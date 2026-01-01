import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface OrderCompletedProps {
  navigation?: any;
  route?: any;
  onContinueShopping?: () => void;
}

const OrderCompleted: React.FC<OrderCompletedProps> = ({ navigation, onContinueShopping }) => {
  const handleContinue = () => {
    if (onContinueShopping) {
      onContinueShopping();
    } else if (navigation) {
      navigation.navigate('HomepageReader');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Order Completed</Text>

        <View style={styles.phoneContainer}>
          <View style={styles.phone}>
            <View style={styles.notch} />

            <View style={styles.phoneScreen}>
              <View style={styles.checkmarkCircle}>
                <Ionicons name="checkmark" size={60} color="#FFF" />
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 36,
    paddingTop: 80,
    paddingBottom: 60,
  },
  title: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  phoneContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  phone: {
    width: 150,
    height: 280,
    borderRadius: 35,
    borderWidth: 8,
    borderColor: '#F3BD55',
    backgroundColor: '#FFF',
    paddingTop: 20,
    paddingHorizontal: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  notch: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -30,
    width: 60,
    height: 20,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    backgroundColor: '#F3BD55',
  },
  phoneScreen: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    marginTop: 8,
  },
  checkmarkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#49B02D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButton: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 21.6,
  },
});

export default OrderCompleted;
