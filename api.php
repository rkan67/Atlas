<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
declare(strict_types=1);
set_time_limit(120);
require __DIR__ . '/app/sikker.php';
require __DIR__ . '/app/ejer.php';

function svar($d, int $kode = 200): void
{
    http_response_code($kode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR);
    exit;
}

$ejer = false;
try {
    Sikker::hoveder('data');
    if (!extension_loaded('pdo_sqlite')) throw new RuntimeException('PHP mangler SQLite. Slå extension=pdo_sqlite til i php.ini.');
    $_GET = array_filter($_GET, 'is_string');       // lister i adressen er altid forsøg på at finde fejl
    $ejer = Ejer::er();
    if (!$ejer) Atlas::$brems = [Sikker::class, 'brems'];
    $lang = ($_GET['lang'] ?? '') === 'da' || !isset($_GET['lang']) ? 'da' : 'en';   // andre sprog end dansk får engelske opslag
    switch ($_GET['a'] ?? '') {
        case 'start':    {
            $s = Atlas::start();
            foreach ($s['kilder'] as &$k) $k['fejl'] = Atlas::fejlFor($k['fejl'], $ejer);
            unset($k);
            $s['ansvarlig'] = (string)Atlas::cfg('ansvarlig');
            if (random_int(1, 50) === 1) { require_once __DIR__ . '/app/indberet.php'; Indberet::ryd(); }
            if ($ejer) {                 // kun ejeren får knapperne til sine egne sider at se
                require_once __DIR__ . '/app/indberet.php';
                $s['ejer'] = true;
                $s['nye'] = Indberet::nye();
            }
            svar($s);
        }
        case 'opdater':
            if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') svar(['fejl' => 'Kun POST'], 405);
            if (($_SERVER['HTTP_X_ATLAS'] ?? '') !== 'atlas') svar(['fejl' => 'Ukendt forespørgsel'], 400);     // kan ikke sættes af en fremmed side
            $k = Atlas::opdater((string)($_GET['k'] ?? ''), isset($_GET['tving']) && $ejer);
            svar(['fejl' => Atlas::fejlFor($k['fejl'], $ejer)] + $k);
        case 'meld':     // en bruger rapporterer en fejl. Overskriften kan ikke sættes af en fremmed side
            if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') svar(['fejl' => 'Kun POST'], 405);
            if (($_SERVER['HTTP_X_ATLAS'] ?? '') !== 'meld') svar(['fejl' => 'Ukendt forespørgsel'], 400);
            require __DIR__ . '/app/indberet.php';
            $d = json_decode((string)file_get_contents('php://input', false, null, 0, 40000), true);
            if (!is_array($d)) svar(['fejl' => 'Ukendt forespørgsel'], 400);
            svar(Indberet::modtag($d, Sikker::ip()));
        case 'wiki':     svar(Atlas::wiki(Atlas::sted(), $lang));
        case 'vejr':     svar(Atlas::vejr(Atlas::sted()));
        case 'by':       svar(Atlas::by(Atlas::sted(), $lang));
        case 'klima':    svar(Atlas::klima(Atlas::sted()));
        case 'arv':      svar(Atlas::arv());
        case 'parker':   svar(Atlas::parker());
        case 'dyr':      svar(Atlas::dyr());
        case 'dyrset':   svar(Atlas::dyrset((string)($_GET['id'] ?? '')));
        case 'skaelv':   svar(Atlas::skaelv((string)($_GET['p'] ?? '')));
        case 'vulkaner': svar(Atlas::vulkaner());
        case 'hoejde':   svar(Atlas::hoejde(Atlas::sted()));
        case 'naerved':  svar(Atlas::naerved(Atlas::sted(), $lang));
        case 'vejrkort': svar(Atlas::vejrkort((int)($_GET['n'] ?? 0)));
        case 'rejse':    svar(Atlas::rejse((string)($_GET['k'] ?? '')));
        case 'alder':    svar(Atlas::alder((string)($_GET['land'] ?? '')));
        case 'historik': svar(Atlas::historik((string)($_GET['land'] ?? ''), (string)($_GET['k'] ?? '')));
        default:         svar(['fejl' => 'Ukendt forespørgsel'], 404);
    }
} catch (Throwable $e) {
    svar(['fejl' => Sikker::fejltekst($e, $ejer)], $e instanceof InvalidArgumentException ? 400 : ($e instanceof ForMange ? 429 : ($e instanceof PDOException ? 500 : 502)));
}
