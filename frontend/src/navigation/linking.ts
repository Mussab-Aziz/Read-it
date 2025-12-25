/**
 * Deep Linking Configuration
 */

import { LinkingOptions } from '@react-navigation/native';
import { RootStackParamList } from './types';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['readit://', 'https://readit.app', 'http://localhost:3000'],
  config: {
    screens: {
      ResetPasswordPage: {
        path: 'reset-password',
        parse: {
          token: (token: string) => token,
        },
      },
      LoginPage: 'login',
      SignupOptions: 'signup',
      ForgotPassword: 'forgot-password',
    },
  },
};

export default linking;
