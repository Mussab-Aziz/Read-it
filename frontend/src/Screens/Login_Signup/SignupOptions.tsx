import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#FDFCF7',
  buttonWhite: '#FFFFFF',
  text: '#000000',
};

import { NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  SignupForReader: undefined;
  SignupForAuthor: undefined;
  LoginPage: undefined;
};

type SignupOptionsProps = {
  navigation: NavigationProp<RootStackParamList>;
};

export default function SignupOptions({ navigation }: SignupOptionsProps) {
  const handleSignupReader = () => {
    navigation.navigate('SignupForReader');
  };

  const handleSignupAuthor = () => {
    navigation.navigate('SignupForAuthor');
  };

  const handleLogin = () => {
    navigation.navigate('LoginPage');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <View style={styles.content}>
        <Text style={styles.logo}>Read-it</Text>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleSignupReader}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, styles.primaryButtonText]}>
              Signup As Reader
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleSignupAuthor}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              Signup As Author
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Have an account? </Text>
          <TouchableOpacity onPress={handleLogin} activeOpacity={0.7}>
            <Text style={[styles.loginText, styles.loginLink]}>Log in</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const scale = Math.min(width, height) / 375; // Base scale on iPhone 8 width

const scaledSize = (size: number) => Math.round(size * scale);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scaledSize(38),
    paddingVertical: scaledSize(20),
    paddingTop: scaledSize(15),
  },
  logo: {
    fontFamily: 'adlery-pro.regular',
    fontSize: scaledSize(56),
    fontWeight: '400',
    color: colors.white,
    letterSpacing: 0,
    lineHeight: scaledSize(72),
    marginTop: 0,
    marginBottom: height * 0.12, // 12% of screen height
    textAlign: 'center',
    width: '100%',
  },
  buttonsContainer: {
    width: '100%',
    gap: scaledSize(24),
    marginBottom: height * 0.04, // 4% of screen height
    maxWidth: 500, // Maximum width for larger screens
    paddingHorizontal: scaledSize(10),
  },
  button: {
    width: '100%',
    height: scaledSize(65),
    borderRadius: scaledSize(10),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scaledSize(20),
    minHeight: 48, // Minimum touch target size
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.buttonWhite,
    borderWidth: scaledSize(1.2),
    borderColor: 'rgba(232, 232, 228, 0.16)',
  },
  buttonText: {
    fontSize: scaledSize(20),
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryButtonText: {
    color: colors.text,
  },
  secondaryButtonText: {
    color: colors.text,
  },
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: scaledSize(30),
    paddingVertical: scaledSize(20),
  },
  loginText: {
    fontSize: scaledSize(21),
    fontWeight: '400',
    color: colors.white,
    letterSpacing: -0.45,
  },
  loginLink: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
});