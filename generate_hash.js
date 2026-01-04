import bcrypt from 'bcryptjs';

const password = 'Pelotica26*';
bcrypt.hash(password, 10).then(hash => {
    console.log('HASH_RESULT:', hash);
});
