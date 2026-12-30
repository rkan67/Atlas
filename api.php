<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
declare(strict_types=1);
ini_set('display_errors', '0');
error_reporting(E_ALL);
set_time_limit(120);
require __DIR__ . '/app/kerne.php';

function svar($d, int $kode = 200): void
{
    http_response_code($kode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR);
    exit;
}

try {
    if (!extension_loaded('pdo_sqlite')) throw new RuntimeException('PHP mangler SQLite. Slå extension=pdo_sqlite til i php.ini.');
    $lang = ($_GET['lang'] ?? '') === 'da' || !isset($_GET['lang']) ? 'da' : 'en';   // andre sprog end dansk får engelske opslag
    switch ($_GET['a'] ?? '') {
        case 'start':    {
            require __DIR__ . '/app/ejer.php';
            $s = Atlas::start();
            if (Ejer::er()) {                 // kun ejeren får knapperne til sine egne sider at se
                require __DIR__ . '/app/indberet.php';
                $s['ejer'] = true;
                $s['nye'] = Indberet::nye();
            }
            svar($s);
        }
        case 'opdater':
            if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') svar(['fejl' => 'Kun POST'], 405);
            require __DIR__ . '/app/ejer.php';
            svar(Atlas::opdater((string)($_GET['k'] ?? ''), isset($_GET['tving']) && Ejer::er()));
        case 'meld':     // en bruger rapporterer en fejl. Overskriften kan ikke sættes af en fremmed side
            if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') svar(['fejl' => 'Kun POST'], 405);
            if (($_SERVER['HTTP_X_ATLAS'] ?? '') !== 'meld') svar(['fejl' => 'Ukendt forespørgsel'], 400);
            require __DIR__ . '/app/indberet.php';
            $d = json_decode((string)file_get_contents('php://input', false, null, 0, 40000), true);
            if (!is_array($d)) svar(['fejl' => 'Ukendt forespørgsel'], 400);
            try { svar(Indberet::modtag($d, (string)($_SERVER['REMOTE_ADDR'] ?? ''))); } catch (ForMange $e) { svar(['fejl' => $e->getMessage()], 429); }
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
} catch (InvalidArgumentException $e) {
    svar(['fejl' => $e->getMessage()], 400);
} catch (PDOException $e) {
    svar(['fejl' => 'Databasen kan ikke åbnes. Kontrollér, at PHP må skrive i mappen data. (' . $e->getMessage() . ')'], 500);
} catch (Throwable $e) {
    svar(['fejl' => $e->getMessage()], 502);
}
