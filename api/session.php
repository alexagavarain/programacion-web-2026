<?php
require __DIR__ . '/auth.php';

response(['user' => currentUser()]);   