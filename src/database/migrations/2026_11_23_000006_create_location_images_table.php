<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('location_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('location_id')->constrained()->cascadeOnDelete();
            // Eigen upload (WebP op de public-schijf) óf een beeld uit de beeldbank.
            $table->string('path')->nullable();
            $table->string('thumb_path')->nullable();
            $table->string('external_url', 500)->nullable();
            $table->string('external_thumb_url', 500)->nullable();
            $table->string('alt', 255);
            $table->text('caption')->nullable();
            $table->string('source_url', 500)->nullable();
            $table->string('catalog_number', 50)->nullable();
            $table->string('maker', 160)->nullable();
            $table->string('dating', 80)->nullable();
            $table->string('license', 60)->nullable();
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['location_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('location_images');
    }
};
