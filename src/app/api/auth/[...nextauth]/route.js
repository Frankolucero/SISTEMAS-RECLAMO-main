import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export const authOptions = {
  // 1. Proveedores (Sin cambios)
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },

      // 2. Lógica de Autorización
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email y contraseña requeridos.');
        }

        // Buscar al usuario en la base de datos
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        }); // <-- No es necesario 'select', traemos el usuario completo

        if (!user) {
          throw new Error('No existe un usuario con ese email.');
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          throw new Error('Contraseña incorrecta.');
        }

        if (!user.isApproved) {
          throw new Error(
            'Tu cuenta está pendiente de aprobación por un moderador.'
          );
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() },
        });

        // Devolvemos el usuario a Next-Auth
        return {
          id: user.id,
          email: user.email,
          nombre: user.nombre,
          apellido: user.apellido,
          rol: user.rol,
          foto: user.foto, // <-- AÑADIDO: Pasamos la URL de la foto
        };
      },
    }),
  ],

  // 3. Configuración de Sesión (Sin cambios)
  session: {
    strategy: 'jwt',
  },

  // 4. Callbacks (Aquí añadimos la foto)
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.rol = user.rol;
        token.nombreCompleto = `${user.nombre} ${user.apellido}`;
        token.foto = user.foto; // <-- AÑADIDO: Guardamos la foto en el token
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.rol = token.rol;
        session.user.nombreCompleto = token.nombreCompleto;
        session.user.foto = token.foto; // <-- AÑADIDO: Pasamos la foto del token a la sesión
      }
      return session;
    },
  },

  // 5. Páginas (Sin cambios)
  pages: {
    signIn: '/login',
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };