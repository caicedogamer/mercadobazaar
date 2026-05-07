<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    /** GET /api/students?search= */
    public function index(Request $request)
    {
        $search = $request->query('search', '');

        $students = Student::query()
            ->when($search, function ($q) use ($search) {
                $q->where('name',   'like', "%{$search}%")
                  ->orWhere('email',  'like', "%{$search}%")
                  ->orWhere('course', 'like', "%{$search}%");
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($students);
    }

    /** GET /api/students/{student} */
    public function show(Student $student)
    {
        return response()->json($student);
    }

    /** POST /api/students */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'   => 'required|string|max:255',
            'email'  => 'required|email|unique:students,email',
            'age'    => 'required|integer|min:1|max:120',
            'course' => 'required|string|max:255',
        ]);

        return response()->json(Student::create($data), 201);
    }

    /** PUT /api/students/{student} */
    public function update(Request $request, Student $student)
    {
        $data = $request->validate([
            'name'   => 'required|string|max:255',
            'email'  => "required|email|unique:students,email,{$student->id}",
            'age'    => 'required|integer|min:1|max:120',
            'course' => 'required|string|max:255',
        ]);

        $student->update($data);

        return response()->json($student);
    }

    /** DELETE /api/students/{student} */
    public function destroy(Student $student)
    {
        $student->delete();

        return response()->json(['message' => 'Student deleted successfully.']);
    }
}
