set -e
if [ ! -f .env ]; then
  cp .env.example .env
  php artisan key:generate
fi
chmod -R a+rwX storage bootstrap/cache
php artisan migrate --force --seed
exec php-fpm
