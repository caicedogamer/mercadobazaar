<?php

namespace Database\Seeders;

use App\Models\Student;
use Illuminate\Database\Seeder;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $students = [
            ['name' => 'Maria Garcia',    'email' => 'maria@uni.edu',   'age' => 22, 'course' => 'Computer Science'],
            ['name' => 'Carlos Rivera',   'email' => 'carlos@uni.edu',  'age' => 24, 'course' => 'Software Engineering'],
            ['name' => 'Ana Lopez',       'email' => 'ana@uni.edu',     'age' => 19, 'course' => 'Mathematics'],
            ['name' => 'Luis Ramirez',    'email' => 'luis@uni.edu',    'age' => 25, 'course' => 'Data Science'],
            ['name' => 'Sofia Mendez',    'email' => 'sofia@uni.edu',   'age' => 21, 'course' => 'Web Development'],
        ];

        foreach ($students as $data) {
            Student::updateOrCreate(['email' => $data['email']], $data);
        }
    }
}
