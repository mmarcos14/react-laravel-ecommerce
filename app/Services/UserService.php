<?php

namespace App\Services;
use App\Models\Order;
use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserService
{
    protected $userRepository;

    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }


    // =========================
    // REGISTER
    // =========================

    public function register(array $data): User
    {
        $user = $this->userRepository->create([
            'lastname'  => $data['lastname'] ?? null,
            'firstname' => $data['firstname'] ?? null,
            'email'     => $data['email'],
            'password'  => Hash::make($data['password']),
        ]);

        Auth::login($user);

        request()->session()->regenerate();

        return $user;
    }


    // =========================
    // ADDRESSE PRINCIPALE
    // =========================

    public function AddAdress(array $data, Order $order)
    {
        $user = Auth::user();

        // Vérifier si un utilisateur est connecté
        if (!$user) {
            return null;
        }

        // Vérifier si l'utilisateur possède déjà une adresse
        if ($user->adresse()->exists()) {
            return null;
        }

        // Créer la première adresse
        return $user->adresse()->create([
            'adress'   => $data['address'] ?? null,
            'city'     => $data['city'] ?? null,
            'country'  => $data['country'] ?? null,
            'zip'      => $data['zip'] ?? null,
            'phone'    => $data['phone'] ?? null,
            'name'     => $data['firstname'] ?? null,
            'lastname' => $data['lastname'] ?? null,
            'order_id' => $order->id,
        ]);
    }


    // =========================
    // ADRESSE DE LIVRAISON
    // =========================

    public function DeliveryAdress(array $data, Order $order)
    {
        $user = Auth::user();

        // Vérifier si un utilisateur est connecté
        if (!$user) {
            return null;
        }

        // Chercher l'adresse principale
        $mainAddress = $user->adresse()->first();

        // Si aucune adresse n'existe,
        // créer l'adresse principale
        if (!$mainAddress) {
            return $this->AddAdress($data, $order);
        }


        // =========================
        // Récupérer les champs 2
        // =========================

        $name2     = $data['name2'] ?? null;
        $lastname2 = $data['lastname2'] ?? null;
        $street2   = $data['street2'] ?? null;
        $city2     = $data['city2'] ?? null;
        $country2  = $data['country2'] ?? null;
        $zip2      = $data['zip2'] ?? null;
        $phone2    = $data['phone2'] ?? null;


        // =========================
        // Vérifier si tous les champs
        // de livraison sont remplis
        // =========================

        if (
            empty($name2) ||
            empty($lastname2) ||
            empty($street2) ||
            empty($city2) ||
            empty($country2) ||
            empty($zip2) ||
            empty($phone2)
        ) {
            // Pas d'adresse secondaire
            // donc utiliser l'adresse principale
            return $mainAddress;
        }


        // =========================
        // Créer l'adresse de livraison
        // =========================

        return $user->adresse()->create([
            'adress'   => $street2,
            'city'     => $city2,
            'country'  => $country2,
            'zip'      => $zip2,
            'name'     => $name2,
            'lastname' => $lastname2,
            'phone'    => $phone2,
            'order_id' => $order->id,
        ]);
    }


    // =========================
    // LOGIN
    // =========================

    public function login(Request $request)
    {
        // Vérifier les données envoyées
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        // S'il y a une erreur
        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()
            ], 422);
        }

        // Récupérer les données validées
        $data = $validator->validate();

        // Appeler le repository
        $success = $this->userRepository->login($data);

        // Mauvais email ou mot de passe
        if (!$success) {
            return response()->json([
                'message' => 'Credentials invalid'
            ], 401);
        }

        // Connexion réussie
        return response()->json([
            'message' => 'Login successful',
            'user'    => $success
        ], 200);
    }


    // =========================
    // LOGOUT
    // =========================

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Déconnexion réussie.'
        ], 200);
    }
}

