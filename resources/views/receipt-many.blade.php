<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
    <meta charset="UTF-8">
    <title>Reçu de paiement</title>
    <style>
        @page { size: {{ $pageW ?? '148mm' }} {{ $pageH ?? '210mm' }}; margin: 0; }
        * { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        html, body { margin: 0; color: #334155; font-size: {{ ($size ?? 'a5') === 'a6' ? '10px' : '12px' }}; }
        body { width: {{ $pageW ?? '148mm' }}; }

        .sheet { padding: {{ ($size ?? 'a5') === 'a6' ? '18px 18px' : '30px 30px' }}; box-sizing: border-box; display: flex; flex-direction: column; min-height: {{ $pageH ?? '210mm' }}; }

        .bottom { margin-top: auto; }

        @media screen {
            body { background: #f1f5f9; }
            .sheet { width: {{ $pageW ?? '148mm' }}; margin: 20px auto; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,.12); }
        }

        .top { text-align: center; }
        .top img { max-height: 34px; margin-bottom: 6px; }
        .brand { font-size: 12px; font-weight: bold; color: #4f46e5; letter-spacing: .5px; }
        .doc-title { margin-top: 10px; font-size: 9px; letter-spacing: 3px; color: #94a3b8; text-transform: uppercase; }

        .divider { height: 1px; background: #e8ecf3; margin: 12px 0; }

        .meta { width: 100%; }
        .meta td { font-size: 9px; color: #94a3b8; padding: 0; }
        .meta .r { text-align: right; }
        .meta b { color: #475569; }

        .info { width: 100%; border-collapse: collapse; margin-top: 4px; }
        .info td { padding: 6px 0; border-bottom: 1px solid #f1f4f9; vertical-align: middle; }
        .info .k { color: #94a3b8; font-size: 9px; }
        .info .v { text-align: right; font-weight: bold; color: #1e293b; font-size: 10px; }

        /* Months list */
        .months { width: 100%; border-collapse: collapse; margin-top: 12px; }
        .months th { text-align: left; font-size: 8px; letter-spacing: 1px; text-transform: uppercase; color: #94a3b8; padding: 4px 0; border-bottom: 1px solid #e8ecf3; }
        .months th.r { text-align: right; }
        .months td { padding: 6px 0; border-bottom: 1px solid #f1f4f9; font-size: 10px; color: #1e293b; }
        .months td.r { text-align: right; font-weight: bold; }

        .amount { margin-top: 14px; background: #4f46e5; border-radius: 10px; padding: 12px 14px; color: #ffffff; }
        .amount table { width: 100%; }
        .amount .lbl { font-size: 9px; color: #c7d2fe; letter-spacing: 1px; text-transform: uppercase; }
        .amount .val { text-align: right; font-size: 20px; font-weight: bold; }

        .badge { display: inline-block; margin-top: 12px; padding: 3px 10px; border: 1px solid #86efac;
                 color: #16a34a; border-radius: 20px; font-size: 8px; letter-spacing: 1px; text-transform: uppercase; font-weight: bold; }

        .footer { text-align: center; margin-top: 16px; color: #b4bdca; font-size: 8px; }
        .footer .phone { color: #64748b; font-weight: bold; font-size: 9px; }
    </style>
</head>
<body>
    <div class="sheet">

        <div class="top">
            <img src="{{ asset('logo.webp') }}" alt="Soufiane Wifi">
            <div class="brand">SOUFIANE WIFI</div>
            <div class="doc-title">Reçu de paiement</div>
        </div>

        <div class="divider"></div>

        <table class="meta">
            <tr>
                <td>Reçu <b>#{{ str_pad($payments->first()->id, 5, '0', STR_PAD_LEFT) }}</b></td>
                <td class="r">{{ $payments->first()->created_at->format('d/m/Y') }}</td>
            </tr>
        </table>

        <table class="info">
            <tr>
                <td class="k">Client</td>
                <td class="v">{{ $client->name }}</td>
            </tr>
            <tr>
                <td class="k">N° de paiement</td>
                <td class="v">{{ $client->code }}</td>
            </tr>
            <tr>
                <td class="k">Téléphone</td>
                <td class="v">{{ $client->phone }}</td>
            </tr>
        </table>

        <table class="months">
            <tr>
                <th>N° facture</th>
                <th>Mois</th>
                <th class="r">Montant</th>
            </tr>
            @foreach ($payments as $p)
                <tr>
                    <td>#{{ $p->invoice->id }}</td>
                    <td>{{ \Carbon\Carbon::parse($p->invoice->date)->format('m/Y') }}</td>
                    <td class="r">{{ $unit }} DH</td>
                </tr>
            @endforeach
        </table>

        <div class="amount">
            <table>
                <tr>
                    <td class="lbl">Total payé ({{ $payments->count() }} mois)</td>
                    <td class="val">{{ $amount }} DH</td>
                </tr>
            </table>
        </div>

        <div class="bottom">
            <div style="text-align:center;">
                <span class="badge">Payé</span>
            </div>

            <div class="footer">
                <div>Merci de votre confiance</div>
                <div class="phone" style="margin-top:3px;">+212 635-917113</div>
            </div>
        </div>

    </div>

    <script>
        window.addEventListener('load', function () {
            const img = document.querySelector('.top img');
            if (img && !img.complete) {
                img.addEventListener('load', () => window.print());
                img.addEventListener('error', () => window.print());
            } else {
                window.print();
            }
        });
        window.addEventListener('afterprint', function () {
            window.close();
        });
    </script>
</body>
</html>
