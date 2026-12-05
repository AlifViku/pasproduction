<?php

namespace App\Providers;

use App\Services\Pembayaran\BypassGateway;
use App\Services\Pembayaran\PaymentGateway;
use App\Services\Pembayaran\SolosmartpayGateway;
use Illuminate\Auth\Notifications\ResetPassword;
use InvalidArgumentException;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(PaymentGateway::class, fn () => match (config('services.pembayaran.driver')) {
            'bypass' => new BypassGateway,
            'solosmartpay' => new SolosmartpayGateway(
                (string) config('services.solosmartpay.token'),
                config('services.solosmartpay.base_url'),
                rtrim((string) config('app.frontend_url'), '/').'/status',
            ),
            default => throw new InvalidArgumentException('Driver pembayaran tidak dikenal: '.config('services.pembayaran.driver')),
        });
    }

    public function boot(): void
    {
        ResetPassword::createUrlUsing(fn ($user, string $token) => self::urlResetPassword($user, $token));

        ResetPassword::toMailUsing(function ($user, string $token) {
            $menit = config('auth.passwords.users.expire');

            return (new MailMessage)
                ->subject('Reset password akun PAS Production')
                ->greeting('Halo, '.$user->nama)
                ->line('Ada permintaan reset password untuk akun PAS Production dengan email ini.')
                ->action('Atur password baru', self::urlResetPassword($user, $token))
                ->line("Link ini berlaku {$menit} menit.")
                ->line('Kalau kamu tidak merasa meminta reset password, abaikan email ini. Password lama tetap berlaku.')
                ->salutation('PAS Production');
        });
    }

    // Link di email membuka halaman reset di frontend React, bukan route web Laravel.
    public static function urlResetPassword($user, string $token): string
    {
        return rtrim(config('app.frontend_url'), '/').'/reset-password?'.http_build_query([
            'token' => $token,
            'email' => $user->getEmailForPasswordReset(),
        ]);
    }
}
