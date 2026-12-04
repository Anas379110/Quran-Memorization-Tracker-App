FROM nginx:1.27-alpine
# Static PWA: the whole app lives in docs/ (served by GitHub Pages).
COPY docs/ /usr/share/nginx/html/
EXPOSE 80
