
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import morgan from 'morgan';
import openapiValidator from 'express-openapi-validator';

const app = express();
const port = 3100;
const swaggerDocument = YAML.load('./openapi.yaml');
let libros = [
  {
    id: 1,
    titulo: "Cien años de soledad",
    clave: "07474728",
    autor: "Gabriel Garcia Marquez"
  },
  {
    id: 2,
    titulo: "El principito",
    clave: "12345678",
    autor: "Antoine de Saint-Exupéry"
  }
];
let id = 3;

app.use(morgan('dev'));
app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(
  openapiValidator.middleware({
    apiSpec: swaggerDocument,
    validateRequests: true,
    validateResponses: true,
    ignorePaths: /\/docs\//
  })
)
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    message: err.message,
    errors: err.errors
  })
})

app.post('/libros', (req, res) => {
  const { titulo, clave, autor } = req.body;
  const newLibro = { id: id++, titulo, clave, autor };
  libros.push(newLibro);
  res.status(201).json(newLibro);
});

app.get('/libros/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  console.log(id)
  const libro = libros.find(libro => libro.id === id);
  if (!libro) {
    return res.status(404).json({ message: 'Libro no encontrado' });
  }
  res.status(200).json({
    titulo: libro.titulo,
    autor: libro.autor
  });
})

app.post('/libros/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { titulo, clave, autor } = req.body;
  const libroIndex = libros.findIndex(libro => libro.id === id);
  if (libroIndex === -1) {
    return res.status(404).json({ message: 'Libro no encontrado' });
  }
  libros[libroIndex] = { id, titulo, clave, autor };
  res.status(200).json({ 
    id: libros[libroIndex].id,
    titulo: libros[libroIndex].titulo,
    clave: libros[libroIndex].clave,
    autor: libros[libroIndex].autor
  });
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});