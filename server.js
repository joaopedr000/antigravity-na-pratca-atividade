import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Configuração de diretório para ES Modules em Node.js
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Mapeamento de tipos MIME para servir arquivos estáticos corretamente
const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// Criação do Servidor HTTP Nativo com Node.js
const server = http.createServer((req, res) => {
    // Definir arquivo a ser servido
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    // Leitura do arquivo no disco
    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end('<h1>404 - Página não encontrada</h1>');
            } else {
                res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`<h1>500 - Erro interno no servidor</h1><p>${err.code}</p>`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

// Inicialização do servidor na porta 3000
server.listen(PORT, () => {
    console.log('\n==================================================');
    console.log('🚀 SERVIDOR NODE.JS (FINANCESVIBE) INICIALIZADO!');
    console.log('==================================================');
    console.log(`👉 Acesse no seu navegador: http://localhost:${PORT}`);
    console.log('==================================================\n');
});
