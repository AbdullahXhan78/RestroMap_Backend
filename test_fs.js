const fs = require('fs');
fs.writeFileSync('test_output.txt', 'START\n');
try {
    console.log('HELLO');
    fs.appendFileSync('test_output.txt', 'LOGGED\n');
} finally {
    fs.appendFileSync('test_output.txt', 'END\n');
}
