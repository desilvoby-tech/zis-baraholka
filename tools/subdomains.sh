#!/bin/bash
# abisto (02.12.2026): поддомены разделов re.abisto.by, auto.abisto.by, uslugi.abisto.by.
# Сайт abisto.by живёт на GitHub Pages; этот сервер принимает поддомены и показывает тот же сайт (прокси на abisto.by).
# Перед запуском: в DNS домена abisto.by добавить три A-записи re, auto, uslugi → IP этого сервера.
# Запуск: curl -sL https://raw.githubusercontent.com/desilvoby-tech/zis-baraholka/main/tools/subdomains.sh | bash
set -e
D="re.abisto.by auto.abisto.by uslugi.abisto.by"
IP=$(curl -s4 --max-time 5 https://api.ipify.org || hostname -I | awk '{print $1}')
echo "IP сервера: $IP"
for h in $D; do r=$(getent ahostsv4 $h | awk 'NR==1{print $1}'); echo "$h → ${r:-нет записи}"; done
echo "--- кто слушает 80/443:"; ss -ltnp 2>/dev/null | grep -E ':(80|443) ' || true
BAD=0; for h in $D; do r=$(getent ahostsv4 $h | awk 'NR==1{print $1}'); [ "$r" = "$IP" ] || BAD=1; done
if [ $BAD = 1 ]; then echo "DNS ещё не указывает на этот сервер ($IP). Добавьте A-записи и запустите снова через 10–30 минут."; exit 1; fi
if docker ps --format '{{.Names}}' 2>/dev/null | grep -qi caddy || systemctl is-active --quiet caddy 2>/dev/null; then
  CF=$(ls /etc/caddy/Caddyfile 2>/dev/null || docker inspect $(docker ps --format '{{.Names}}' | grep -i caddy | head -1) --format '{{range .Mounts}}{{if eq .Destination "/etc/caddy/Caddyfile"}}{{.Source}}{{end}}{{end}}' 2>/dev/null)
  [ -z "$CF" ] && { echo "Caddy найден, но не нашёл Caddyfile — пришлите этот вывод"; exit 1; }
  grep -q "re.abisto.by" "$CF" && echo "В $CF уже есть поддомены" || { cp "$CF" "$CF.bak.$(date +%s)"; cat >> "$CF" <<'C'

re.abisto.by, auto.abisto.by, uslugi.abisto.by {
	reverse_proxy https://abisto.by {
		header_up Host abisto.by
	}
}
C
  echo "Добавил в $CF"; }
  if systemctl is-active --quiet caddy 2>/dev/null; then systemctl reload caddy; else docker exec $(docker ps --format '{{.Names}}' | grep -i caddy | head -1) caddy reload --config /etc/caddy/Caddyfile; fi
elif command -v nginx >/dev/null 2>&1; then
  cat > /etc/nginx/conf.d/abisto-sub.conf <<'N'
server {
  listen 80;
  server_name re.abisto.by auto.abisto.by uslugi.abisto.by;
  location / {
    proxy_pass https://abisto.by;
    proxy_set_header Host abisto.by;
    proxy_ssl_server_name on;
    proxy_ssl_name abisto.by;
  }
}
N
  nginx -t && systemctl reload nginx
  command -v certbot >/dev/null || { apt-get update -qq && apt-get install -y -qq certbot python3-certbot-nginx; }
  certbot --nginx --non-interactive --agree-tos --register-unsafely-without-email --redirect -d re.abisto.by -d auto.abisto.by -d uslugi.abisto.by
else
  echo "На сервере нет nginx и Caddy. Пришлите этот вывод — подскажу, как подключить."; exit 1
fi
sleep 3
for h in $D; do echo "$h: $(curl -s -o /dev/null -w '%{http_code}' https://$h/)"; done
echo "ГОТОВО"
