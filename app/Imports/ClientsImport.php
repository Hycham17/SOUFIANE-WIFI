<?php

namespace App\Imports;

use App\Models\Client;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;
use Maatwebsite\Excel\Concerns\SkipsFailures;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;

class ClientsImport implements ToModel, WithHeadingRow, WithValidation, SkipsOnFailure
{
    use SkipsFailures;

    public function model(array $row): ?Model
    {
        return new Client([
            'name' => trim((string) ($row['name'] ?? '')),
            'phone' => $this->normalizePhone($row['phone'] ?? ''),
            'code' => (int) $row['code'],
        ]);
    }

    /**
     * Clean each row BEFORE validation, so the same rules as the form apply.
     * Excel often stores phones/codes as numbers and drops the leading zero.
     */
    public function prepareForValidation($row, $index)
    {
        $row['name'] = trim((string) ($row['name'] ?? ''));
        $row['phone'] = $this->normalizePhone($row['phone'] ?? '');
        $row['code'] = preg_replace('/\D/', '', (string) ($row['code'] ?? ''));

        return $row;
    }

    /**
     * Phone: digits only; add the leading zero Excel drops (787… -> 0787…).
     */
    private function normalizePhone($value): string
    {
        $digits = preg_replace('/\D/', '', (string) $value);
        if (strlen($digits) === 9) {
            $digits = '0'.$digits;
        }

        return $digits;
    }

    /**
     * Same strong rules as adding a client by hand. Rows that fail (bad phone,
     * non-numeric or duplicate code, missing name) are skipped and collected
     * in $this->failures().
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string'],
            'phone' => ['required', 'regex:/^0[0-9]{9}$/'],
            'code' => ['required', 'integer', 'min:1', Rule::unique('clients', 'code')],
        ];
    }

    public function customValidationMessages(): array
    {
        return [
            'phone.regex' => 'رقم الهاتف غير صحيح (10 أرقام تبدأ بـ 0).',
            'code.integer' => 'الكود يجب أن يكون أرقامًا فقط.',
            'code.unique' => 'الكود مستعمل بالفعل.',
        ];
    }
}
