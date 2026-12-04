<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tours', function (Blueprint $table) {
            $table->id();
            $table->string('title', 120);
            $table->string('intro_title', 120);
            $table->text('intro_text');
            $table->text('colofon_text');
            $table->string('video_path')->nullable();
            $table->string('video_url', 500)->nullable();
            $table->string('poster_path')->nullable();
            $table->string('subtitles_path')->nullable();
            $table->decimal('video_duration', 8, 2)->default(0);
            $table->string('logo_path')->nullable();
            $table->string('map_type', 20)->default('osm');
            $table->string('historic_map_path')->nullable();
            $table->json('historic_map_bounds')->nullable();
            $table->unsignedSmallInteger('idle_timeout')->default(90);
            $table->boolean('sound_default_on')->default(false);
            $table->boolean('ambient_water')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tours');
    }
};
