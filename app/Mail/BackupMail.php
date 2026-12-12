<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BackupMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $path,
        public string $filename,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'نسخة احتياطية - '.config('app.name').' - '.now()->format('Y-m-d'),
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: '<p style="font-family:sans-serif">مرفق طيه النسخة الاحتياطية لقاعدة البيانات.<br>Backup de la base de données en pièce jointe.</p>',
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromPath($this->path)
                ->as($this->filename)
                ->withMime('application/zip'),
        ];
    }
}
