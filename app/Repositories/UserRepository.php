<?php

namespace App\Repositories;

use App\Models\User;
use Illuminate\Support\Facades\Auth;

class UserRepository
{
    public function create(array $data)
    {
        return User::create($data);
    }

    public function findByEmail(string $email)
    {
        return User::where('email', $email)->first();
    }


    public function login(array $data){
      if(!Auth::attempt($data)){
        return null;
      }

      request()->session()->regenerate();

      return User::with('adresse')->find(Auth::id());
       
    }

    public function findById(int $id)
    {
        return User::find($id);
    }

    public function getAll()
    {
        return User::latest()->get();
    }
}