import { User } from './models/index.js';
import bcrypt from 'bcryptjs';
import sequelize from './config/database.js';

async function verifyAdmin() {
    try {
        await sequelize.sync();
        
        const adminEmail = 'soporte.tecnico@crlingua.com';
        const user = await User.findOne({ where: { username: adminEmail } });
        
        if (!user) {
            console.log('ERROR: Admin user NOT found');
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await User.create({
                username: adminEmail,
                password: hashedPassword,
                fullName: 'Soporte Tecnico',
                role: 'admin'
            });
            console.log('SUCCESS: Admin created');
        } else {
            console.log('SUCCESS: Admin exists:', adminEmail);
            console.log('Full Name:', user.fullName);
            const isValid = await bcrypt.compare('admin123', user.password);
            console.log('Password admin123 is', isValid ? 'CORRECT' : 'INCORRECT');
            if (!isValid) {
                user.password = await bcrypt.hash('admin123', 10);
                await user.save();
                console.log('SUCCESS: Password reset');
            }
        }
        process.exit(0);
    } catch (error) {
        console.error('ERROR:', error.message);
        process.exit(1);
    }
}

verifyAdmin();