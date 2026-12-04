<?php

namespace Database\Factories;

use App\Enums\LocationKind;
use App\Models\Location;
use App\Models\Tour;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Location>
 */
class LocationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = fake()->numberBetween(0, 150);

        return [
            'tour_id' => Tour::factory(),
            'code' => (string) fake()->numberBetween(1, 9),
            'name' => 'De '.fake()->lastName().'brug',
            'kind' => LocationKind::Brug,
            'text' => fake()->paragraph(),
            'scene_description' => fake()->sentence(),
            'needs_review' => false,
            'start_time' => $start,
            'end_time' => $start + 20,
            'lat' => fake()->randomFloat(6, 52.088, 52.092),
            'lng' => fake()->randomFloat(6, 5.119, 5.122),
            'is_published' => true,
        ];
    }

    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => ['is_published' => false]);
    }
}
