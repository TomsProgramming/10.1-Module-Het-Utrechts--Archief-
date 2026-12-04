<?php

namespace Database\Seeders;

use App\Enums\LocationKind;
use App\Enums\MapType;
use App\Models\Tour;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Startinhoud uit het document ‘Bronmateriaal Oudegracht’ van Het Utrechts Archief.
 *
 * - Teksten: letterlijk uit het bronmateriaal. Bij 1b en 1c ontbreekt de tekst;
 *   daar staat een korte concepttekst die in het CMS gemarkeerd is als
 *   ‘controle tekst door HUA’.
 * - Tijdvakken: bepaald aan de hand van het filmfragment (3:03) dat HUA aanleverde.
 *   De boot vaart onder de Gaardbrug (± 0:54), de Maartensbrug (± 1:45), de
 *   Kalisbrug (± 2:05) en vaart vanaf ± 2:36 onder de Stadhuisbrug.
 * - Route: punten op de middellijn van de gracht (OpenStreetMap), getimed op de
 *   momenten dat de boot onder de bruggen door vaart.
 * - Afbeeldingen: uit de beeldbank van HUA (maximaal drie per locatie), met
 *   catalogusnummer, vervaardiger, datering en licentie.
 */
class OudegrachtSeeder extends Seeder
{
    private const BEELDBANK = 'https://hetutrechtsarchief.nl/beeld/';

    private const IMAGE_LARGE = 'https://images.memorix.nl/utr/thumb/1920x1080/';

    private const IMAGE_THUMB = 'https://images.memorix.nl/utr/thumb/500x500/';

    public function run(): void
    {
        DB::transaction(function (): void {
            $tour = Tour::query()->create([
                'title' => 'Ontmoet de Oudegracht',
                'intro_title' => 'Vaar mee door 1929',
                'intro_text' => "Tussen de Gaardbrug en de Bezembrug ligt een bijzonder stuk van de Utrechtse Oudegracht. Je vindt er historische bruggen, oude handelshuizen, werfkelders en sporen van het middeleeuwse handelsleven.\n\nIn 1929 voer er een filmploeg met een bootje over de gracht. Vaar mee! Een aantal plekken wordt tijdens het boottochtje uitgelicht.",
                'colofon_text' => $this->colofon(),
                'video_duration' => 182.8,
                'map_type' => MapType::Osm,
                'idle_timeout' => 90,
                'sound_default_on' => false,
                'ambient_water' => true,
            ]);

            foreach ($this->route() as [$time, $lat, $lng]) {
                $tour->routePoints()->create(['time' => $time, 'lat' => $lat, 'lng' => $lng]);
            }

            foreach ($this->locations() as $data) {
                $images = $data['images'];
                unset($data['images']);

                $location = $tour->locations()->create($data + ['is_published' => true]);

                foreach ($images as $order => $image) {
                    $location->images()->create($this->image($image) + ['sort_order' => $order]);
                }
            }
        });
    }

    /**
     * @return list<array{0: float, 1: float, 2: float}>
     */
    private function route(): array
    {
        return [
            [0.00, 52.088402, 5.121454],   // onder de Hamburgerbrug
            [2.49, 52.088439, 5.121441],
            [23.50, 52.088749, 5.121315],
            [33.30, 52.088896, 5.121274],
            [43.80, 52.089053, 5.121227],
            [54.00, 52.089204, 5.121169],  // Gaardbrug
            [57.68, 52.089293, 5.121127],
            [62.63, 52.089413, 5.121071],
            [67.51, 52.089529, 5.121005],
            [72.59, 52.089645, 5.120916],
            [80.42, 52.089819, 5.120765],
            [89.39, 52.090019, 5.120593],
            [102.36, 52.090328, 5.120420],
            [105.00, 52.090393, 5.120397], // Maartensbrug
            [116.02, 52.090691, 5.120275],
            [125.00, 52.090939, 5.120220], // Kalisbrug
            [129.70, 52.091017, 5.120190],
            [137.95, 52.091152, 5.120127],
            [146.99, 52.091289, 5.120012],
            [152.36, 52.091365, 5.119929],
            [156.00, 52.091409, 5.119858], // begin Stadhuisbrug
            [182.80, 52.091646, 5.119462], // onder de Stadhuisbrug (einde fragment)
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function locations(): array
    {
        return [
            [
                'code' => '1',
                'name' => 'De Gaardbrug',
                'kind' => LocationKind::Brug,
                'start_time' => 0,
                'end_time' => 38,
                'lat' => 52.089199,
                'lng' => 5.121168,
                'text' => 'De Gaardbrug is een van de bruggen over de Utrechtse Oudegracht en ontleent haar naam aan de vroegere bisschoppelijke tuin, die ook wel de ‘gaard’ werd genoemd. Vanaf de brug is er zicht op de Oudegracht en de Domtoren, dit maakt het een populaire plek om foto’s te maken.',
                'scene_description' => 'De film begint onder de boog van de Hamburgerbrug. Recht vooruit zie je de Gaardbrug met haar twee bogen. Rechts staan bomen langs het water.',
                'images' => [
                    ['E154E77CBAE1BBADE0538F04000A554F', '45bf8b14-9fbb-5ee3-e367-37bb389da136', '903109', 'Gezicht op de Oudegracht vanaf de Gaardbrug, met links de achtergevels aan de Lijnmarkt en rechts de Donkere Gaard.', 'Gezicht op de Oudegracht te Utrecht, vanaf de Gaardbrug, met links de achtergevels van de panden aan de Lijnmarkt en rechts de Donkere Gaard.', 'Het Utrechts Archief', '2022', 'CC BY 4.0'],
                    ['0B35692A2EFE5C49924AB82E3B6FEA43', '04bbe625-233d-6fbc-1cf0-80fdf45af226', '22122', 'Doorkijk onder de boog van de Gaardbrug, met op de achtergrond de Maartensbrug.', 'Afbeelding van een doorkijk onder de boog van de Gaardbrug over de Oudegracht te Utrecht met op de achtergrond de Maartensbrug en rechts de Donkere Gaard.', 'C. Stevens', 'juni 1961', 'CC BY 4.0'],
                ],
            ],
            [
                'code' => '1a',
                'name' => 'De middeleeuwse werven en werfkelders',
                'kind' => LocationKind::Plek,
                'start_time' => 38,
                'end_time' => 56,
                'lat' => 52.089120,
                'lng' => 5.121360,
                'text' => 'Langs de gracht zie je de bijzondere combinatie van een hoger gelegen straat en een lager gelegen werf aan het water. Handelaren gebruikten de werfkelders om goederen op te slaan en rechtstreeks vanaf schepen aan te voeren. Zo groeide de Oudegracht uit tot een belangrijke handelsroute door de stad.',
                'scene_description' => 'Vlak voor de Gaardbrug ligt rechts de werf: een lage kade langs het water, onder de straat. Daarna vaart de boot onder de Gaardbrug door.',
                'images' => [
                    ['17304FEB14DD50B580B52031DBDAE08C', '200fa696-de16-1a7b-9ffe-39f4d816e754', '67316', 'Werfkelder bij het pand Oudegracht 190, met links een deel van de Gaardbrug.', 'Gezicht op de werfkelder ter hoogte van het pand Oudegracht 190 te Utrecht, met links een gedeelte van de Gaardbrug.', 'Gemeentearchief Utrecht', '1974', 'CC BY 4.0'],
                ],
            ],
            [
                'code' => '1b',
                'name' => 'Café De Postillon',
                'kind' => LocationKind::Plek,
                'start_time' => 56,
                'end_time' => 68,
                'lat' => 52.089250,
                'lng' => 5.120950,
                'text' => 'Vlak naast de Gaardbrug staat café De Postillon, in het pand Lijnmarkt 50. De voorkant van het café ligt aan de straat, de achterkant kijkt uit over de gracht. Een postiljon was vroeger de koetsier van de postkoets.',
                'scene_description' => 'De boot is net onder de Gaardbrug door gevaren. Links staan de huizen aan de Lijnmarkt.',
                'needs_review' => true,
                'images' => [
                    ['FF48325FF02695B5E0538F04000A4889', 'bab94e7e-2735-9736-19ff-fd6ae697f104', '906087', 'Voorgevel van café De Postillon, Lijnmarkt 50, bij de Gaardbrug.', 'Gezicht op de voorgevel van het pand Lijnmarkt 50 (Café de Postillon) bij de Gaardbrug te Utrecht.', 'D.C. Goosen', '2012', 'CC BY 4.0'],
                ],
            ],
            [
                'code' => '1c',
                'name' => 'Lijnmarkt en Lichte Gaard',
                'kind' => LocationKind::Plek,
                'start_time' => 68,
                'end_time' => 84,
                'lat' => 52.089645,
                'lng' => 5.120916,
                'text' => 'Links van de boot liggen de huizen aan de Lijnmarkt, rechts de Lichte Gaard en de Donkere Gaard. Onder de hoge huizen zie je de werfkelders, met deuren die direct uitkomen op het water. Op de oude foto’s zie je hoe dit stuk gracht door de jaren heen is veranderd.',
                'scene_description' => 'Links staan de hoge achtergevels van de Lijnmarkt, met boogdeuren naar de werfkelders aan het water. In de verte ligt de Maartensbrug.',
                'needs_review' => true,
                'images' => [
                    ['74208D558E535B50BA7C6690258D82BD', '9eccfde2-851f-cb84-0fcd-c581f2f4f0a7', '1587', 'De Oudegracht met op de achtergrond de Maartensbrug; links huizen aan de Lijnmarkt, rechts de Donkere Gaard.', 'Gezicht op de Oudegracht te Utrecht met op de achtergrond de Maartensbrug; links de achtergevels van enkele huizen aan de Lijnmarkt; rechts de achtergevels van de huizen Donkere Gaard 1-13.', null, '1915', 'Publiek Domein'],
                    ['E7B5AE826B105025BA2D34396DA909A1', '1bc62776-9554-9803-a99e-cad07c40cc99', '22275', 'Voorgevels aan de Lichte Gaard, met op de achtergrond de Maartensbrug en de Vismarkt.', 'Gezicht op de voorgevels van de panden Lichte Gaard 8-lager te Utrecht met op de achtergrond de Maartensbrug over de Oudegracht en de Vismarkt.', 'H. Kruythof', '1966', 'CC BY 4.0'],
                    ['FCC5D27D5122834BE0538F04000A363D', '4e7d74fd-ec94-d774-3896-bed862f9cd0e', '905747', 'Grote ijspegels aan de afvoeren naar de Oudegracht onder de Lichte Gaard.', 'Afbeelding van grote ijspegels aan de afvoeren naar de Oudegracht, onder de Lichte Gaard te Utrecht, vanaf de Maartensbrug.', 'D.C. Goosen', '5 februari 2012', 'CC BY 4.0'],
                ],
            ],
            [
                'code' => '2',
                'name' => 'De Maartensbrug',
                'kind' => LocationKind::Brug,
                'start_time' => 84,
                'end_time' => 108,
                'lat' => 52.090401,
                'lng' => 5.120379,
                'text' => 'De Maartensbrug is de oudste brug over de Utrechtse Oudegracht. De brug werd oorspronkelijk de Borchbrug genoemd, omdat hij toegang gaf tot de bisschoppelijke burcht op de plek van het huidige Domplein. De eerste stenen brug werd in 1404 gebouwd en in 1906 verbreed om ruimte te maken voor het toenemende verkeer en de paardentram. De huidige naam verwijst naar Sint-Maarten, de beschermheilige van Utrecht.',
                'scene_description' => 'Over de brede Maartensbrug rijdt een tram. De boot vaart onder de boog van de brug door.',
                'images' => [
                    ['B2BD88E3DE5B2173E0534701000A486F', 'b1b788e0-8305-3e79-8c04-3d3d508cec04', '406922', 'Een schuit met kratten in de Oudegracht, bij de Maartensbrug.', 'Afbeelding van een schuit met kratten in de Oudegracht te Utrecht, ter hoogte van de Maartensbrug.', 'S. Budde', '1960', 'CC BY 4.0'],
                    ['C744769E072555D49E2E03E92DBCB604', '13d36fd9-e198-7c4d-3ec7-8a19b2e9190b', '822378', 'De Maartensbrug gezien vanaf de Gaardbrug, met op de achtergrond het stadhuis.', 'Gezicht op de Maartensbrug over de Oudegracht te Utrecht vanaf de Gaardbrug; op de achtergrond het Stadhuis.', 'Fotodienst GAU', '13 januari 1993', 'CC BY 4.0'],
                    ['40B5CB65EE7835E2E0638F04000A82E2', '9b44fffd-b5a8-2bf0-2665-507eb24613bb', '914725', 'Een rondvaartboot op de Oudegracht, gezien vanaf de Maartensbrug, met in het midden de Kalisbrug.', 'Afbeelding van een rondvaartboot in de Oudegracht te Utrecht, gezien vanaf de Maartensbrug, met links de Zoutmarkt, in het midden de Kalisbrug en rechts de Vismarkt.', 'Het Utrechts Archief', '30 juli 2025', 'CC BY 4.0'],
                ],
            ],
            [
                'code' => '2a',
                'name' => 'De Vismarkt',
                'kind' => LocationKind::Plek,
                'start_time' => 108,
                'end_time' => 117,
                'lat' => 52.090690,
                'lng' => 5.120340,
                'text' => 'De Vismarkt is de oudste markt van Utrecht. Al eeuwenlang wordt op het gedeelte van de Oudegracht tussen de Stadhuisbrug en de Maartensbrug vis verhandeld. Dit deel van de gracht ontleent zijn naam dan ook aan de markt.',
                'scene_description' => 'Achter de Maartensbrug wordt de gracht smaller. Verderop zie je de Kalisbrug met een huisje erop.',
                'images' => [
                    ['72DD2DCB9BAC546FBBBCF5C1111CC735', '1bd5ff65-b4dd-9ad4-46c1-c90205d6073a', '816418', 'Restauratie van een kelder aan de Zoutmarkt, met links een deel van de Maartensbrug.', 'Afbeelding van de restauratie van de kelder aan de Zoutmarkt achter het pand Choorstraat 42 te Utrecht. Links een gedeelte van de Maartensbrug over de Oudegracht.', 'F.F. van der Werf', '1945–1955', 'CC BY 4.0'],
                ],
            ],
            [
                'code' => '3',
                'name' => 'De Kalisbrug',
                'kind' => LocationKind::Brug,
                'start_time' => 117,
                'end_time' => 137,
                'lat' => 52.090945,
                'lng' => 5.120215,
                'text' => 'De Kalisbrug, ook wel Visbrug genoemd, vormde een belangrijk onderdeel van de Vismarkt en diende als visafslag. Wanneer er voldoende vis was aangevoerd, kondigde de stadsomroeper de verkoop aan. De vis werd vers gehouden in viskaren die in de gracht hingen en verkocht vanaf visbanken op de brug. De traditionele vismarkt verdween aan het begin van de 20e eeuw, maar in de winkels aan de Vismarkt bleven nog lange tijd visverkopers actief. De laatste traditionele viswinkel sloot in 1970.',
                'scene_description' => 'Op de Kalisbrug staat een huisje met een dak: het visafslaghuisje. De boot glijdt onder de brug door.',
                'images' => [
                    ['452C4EF2E0F15EDA9ACADF86F8E57F51', 'e29cbbe4-0136-9b3c-7be8-5d3086733270', '603347', 'De Kalisbrug met het visafslaghuisje, met op de achtergrond de zijgevel van het stadhuis.', 'Gezicht op de Oudegracht en de Vismarkt te Utrecht uit het zuiden, met de Kalisbrug met het visafslaghuisje en op de achtergrond de zijgevel van het stadhuis.', 'W.C. van Dijk', '1873', 'Publiek Domein'],
                    ['B92C390A7BF7CB12E0534701000AB712', '326389fa-ea1e-fc17-7418-1cb844feed51', '852298', 'De Kalisbrug met een terras op de werf; links de Zoutmarkt, rechts de Vismarkt en op de achtergrond het stadhuis.', 'Gezicht op de Kalisbrug te Utrecht, met op de voorgrond een terras op de werf langs de Oudegracht, geheel links de huizen aan de Zoutmarkt en rechts de Vismarkt. Op de achtergrond het Stadhuis.', 'Euro Color Cards', '1975', 'CC BY-NC 4.0'],
                    ['B92F162A1FAB12C0E0534701000A2676', '6a4beb57-13d8-9fbe-2bd1-5e51dfcc26ce', '852310', 'Het terras op de Kalisbrug, met op de achtergrond de panden aan de Vismarkt.', 'Afbeelding van het terras op de Kalisbrug te Utrecht, met op de achtergrond de panden aan de Vismarkt.', 'Euro Color Cards', '1975', 'CC BY-NC 4.0'],
                ],
            ],
            [
                'code' => '5',
                'name' => 'De Stadhuisbrug en het stadhuis',
                'kind' => LocationKind::Brug,
                'start_time' => 137,
                'end_time' => 182.8,
                'lat' => 52.091552,
                'lng' => 5.119702,
                'text' => 'De Stadhuisbrug dankt haar naam aan het Utrechtse stadhuis dat direct aan de brug ligt. Op deze plek zetelde het stadsbestuur al vanaf de 14e eeuw. De brug ontstond in de 16e eeuw, toen twee bestaande bruggen, de Broodbrug en de Huidenbrug, met elkaar werden verbonden en overkluisd. Het plein dat hierdoor ontstond, werd gebruikt voor openbare afkondigingen van besluiten van het stadsbestuur en kreeg later de naam Stadhuisbrug.',
                'scene_description' => 'Op de Stadhuisbrug staan veel mensen naar de boot te kijken. Daarachter staat het stadhuis. De boot vaart de lange, donkere doorgang onder de brug in.',
                'images' => [
                    ['AA8056D41AB75229B8D85A70192C714D', '6fe37b70-546a-32ad-eb7a-7bd61764cbfa', '83650', 'De westzijde van de Stadhuisbrug over de Oudegracht.', 'Gezicht op de westzijde van de Stadhuisbrug over de Oudegracht te Utrecht, uit het zuidwesten.', 'Fotodienst GAU', '1976', 'CC BY 4.0'],
                    ['DB73D181F47BBAE0E0538F04000AC07C', '7c7ea0d0-d183-1a9f-1e34-745f7560ae9a', '856849', 'Een terras aan de Oudegracht bij de Stadhuisbrug.', 'Gezicht op het terras aan de Oudegracht te Utrecht ter hoogte van de Stadhuisbrug.', 'J.M. Vermeulen', 'september 1965', 'CC BY 4.0'],
                    ['E368FFAC3A8A51798AB601A94CEAB7AE', '14615f55-344c-5a52-1751-a88aeecf6548', '119657', 'De werf langs de Oudegracht tussen de Stadhuisbrug en de Bezembrug.', 'Gezicht op de werf langs de Oudegracht te Utrecht, tussen de Bezembrug (achtergrond) en Stadhuisbrug.', 'W.M.P.A. en M.L. Bakx', '1969–1970', 'CC BY 4.0'],
                ],
            ],
        ];
    }

    /**
     * @param  array{0: string, 1: string, 2: string, 3: string, 4: string, 5: string|null, 6: string, 7: string}  $image
     * @return array<string, string|null>
     */
    private function image(array $image): array
    {
        [$record, $file, $catalog, $alt, $caption, $maker, $dating, $license] = $image;

        return [
            'external_url' => self::IMAGE_LARGE.$file.'.jpg',
            'external_thumb_url' => self::IMAGE_THUMB.$file.'.jpg',
            'source_url' => self::BEELDBANK.$record,
            'catalog_number' => $catalog,
            'alt' => $alt,
            'caption' => $caption,
            'maker' => $maker,
            'dating' => $dating,
            'license' => $license,
        ];
    }

    private function colofon(): string
    {
        return <<<'TXT'
        Het Utrechts Archief is het geheugen van de stad en provincie Utrecht. Het archief bewaart documenten, foto’s, films en kaarten over de geschiedenis van Utrecht en zorgt ervoor dat deze bronnen voor iedereen beschikbaar zijn.

        Deze applicatie hoort bij de tentoonstelling ‘Ontmoet de Oudegracht’, die in maart 2027 opent ter gelegenheid van 900 jaar Oudegracht. Je vaart mee met een filmopname uit 1929 en ontdekt bij de bruggen, werven en markten wat er op die plek te zien en te beleven was.

        Film: fragment uit ‘Utrecht, zooals u het niet kent’ (Polygoon, 1929), in opdracht van het gemeentebestuur van Utrecht. Collectie Het Utrechts Archief.
        Beelden: beeldbank van Het Utrechts Archief. Bij elk beeld staan de maker, de datering en de licentie.
        Kaart: © OpenStreetMap-bijdragers.

        Ontwerp en ontwikkeling: Tom Tiedemann (Team Oeteldonk), Grafisch Lyceum Utrecht, opleiding Webdevelopment, 2026.
        TXT;
    }
}
