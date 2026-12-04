<?php

namespace Database\Factories;

use App\Enums\MapType;
use App\Models\Tour;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Tour>
 */
class TourFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => 'Ontmoet de Oudegracht',
            'intro_title' => 'Vaar mee door 1929',
            'intro_text' => 'Kijk naar de film en volg op de kaart waar de boot vaart.',
            'colofon_text' => 'Gemaakt voor Het Utrechts Archief.',
            'video_duration' => 182.8,
            'map_type' => MapType::Osm,
            'idle_timeout' => 90,
            'sound_default_on' => false,
            'ambient_water' => true,
        ];
    }
}
