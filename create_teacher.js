import { User, syncDB } from './models/index.js';
import bcrypt from 'bcryptjs';

const createTeacher = async () => {
    const args = process.argv.slice(2);
    
    if (args.length < 3) {
        console.log('Usage: node create_teacher.js <username> <password> <fullName>');
        console.log('Example: node create_teacher.js profr_juan pass123 "Juan Perez"');
        process.exit(1);
    }

    const [username, password, fullName] = args;

    try {
        const exists = await User.findOne({ where: { username } });
        if (exists) {
            console.error('❌ Error: User with username ' + username + ' already exists!');
            process.exit(1);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        await User.create({
            username,
            password: hashedPassword,
            fullName,
            role: 'teacher'
        });

        console.log(`✅ Teacher created successfully!`);
        console.log(`Name: ${fullName}`);
        console.log(`Username: ${username}`);
        console.log(`Role: teacher`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error creating teacher:', error);
        process.exit(1);
    }
};

createTeacher();
