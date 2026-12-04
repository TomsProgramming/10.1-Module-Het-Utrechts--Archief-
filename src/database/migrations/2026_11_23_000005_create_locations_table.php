<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tour_id')->constrained()->cascadeOnDelete();
            $table->string('code', 10);
            $table->string('name', 120);
            $table->string('kind', 20)->default('plek');
            $table->text('text')->nullable();
            $table->text('scene_description')->nullable();
            $table->boolean('needs_review')->default(false);
            $table->decimal('start_time', 8, 2);
            $table->decimal('end_time', 8, 2);
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);
            $table->foreignId('sound_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('is_published')->default(true);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->timestamps();

            $table->index(['tour_id', 'start_time']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('locations');
    }
};
