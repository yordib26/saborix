const bcrypt = require('bcryptjs');

async function main() {
    const password = process.env.SABORIX_HASH_PASSWORD;
    if (!password) {
        console.error('Define SABORIX_HASH_PASSWORD para generar el hash.');
        process.exitCode = 1;
        return;
    }

    const hash = await bcrypt.hash(password, 10);
    console.log(hash);
}

main().catch(() => {
    console.error('No se pudo generar el hash.');
    process.exitCode = 1;
});
