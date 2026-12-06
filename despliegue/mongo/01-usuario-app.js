// Lo corre la imagen de Mongo con el usuario root, solo en el primer arranque (volumen vacío).
const uri = new URL(process.env.APP_MONGO_URI);

db.getSiblingDB('admin').createUser({
  user: decodeURIComponent(uri.username),
  pwd: decodeURIComponent(uri.password),
  roles: [{ role: 'readWrite', db: uri.pathname.slice(1) }],
});
