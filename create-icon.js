const fs = require('fs');
const base64 = 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAHhJREFUWEft1sENwCAIxVCXwzjuH8dROIFUKdIfsP+9gDxuEwAAAADANx4zM/Jc17pW8x6PM1iP27n1GAB8iQEgYAAIGAAaPIGqg+p4A1UHUo/cQNXh7wZSD0g9IPWAFABSAEgBIACAAEAAGAoIBQkFCYUMYQEAAAD//X+T/tYAAAAsSURBVEgA/Y/BAA==';
const buffer = Buffer.from(base64, 'base64');
fs.writeFileSync('public/icon.png', buffer);
console.log('Icon created');
