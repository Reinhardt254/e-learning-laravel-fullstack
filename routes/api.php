<?php

use App\Http\Controllers\Api\PostController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Prefix API route names to avoid clashing with web (Inertia) route names.
Route::apiResource('posts', PostController::class)->names('api.posts');


