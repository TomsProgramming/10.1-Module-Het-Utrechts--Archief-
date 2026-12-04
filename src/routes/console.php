<?php

use Illuminate\Support\Facades\Schedule;

/*
| Taken van de scheduler-container (technisch ontwerp 3.6).
*/

// Elke nacht een back-up van de database en de uploads.
Schedule::command('oudegracht:backup')->dailyAt('03:00')->withoutOverlapping();

// Locaties die langer dan 30 dagen in de prullenbak staan, definitief verwijderen.
Schedule::command('model:prune')->dailyAt('03:30');
