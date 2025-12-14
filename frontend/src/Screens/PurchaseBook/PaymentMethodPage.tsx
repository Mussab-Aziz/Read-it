import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
interface PaymentMethodProps {
  onBack: () => void;
  onContinue: () => void;
}

const PaymentMethod: React.FC<PaymentMethodProps> = ({ onBack, onContinue }) => {
  const [cards, setCards] = useState([
    {
      id: 1,
      lastFour: '4322',
      expiry: '07/2022',
      type: 'visa',
      isDefault: true,
    },
    {
      id: 2,
      lastFour: '1234',
      expiry: '07/2022',
      type: 'mastercard',
      isDefault: false,
    },
    {
      id: 3,
      lastFour: '1234',
      expiry: '07/2022',
      type: 'mastercard',
      isDefault: false,
    },
    {
      id: 4,
      lastFour: '1234',
      expiry: '07/2022',
      type: 'mastercard',
      isDefault: false,
    },
  ]);

  const [selectedCard, setSelectedCard] = useState(1);

  const handleDeleteCard = (cardId: number) => {
    setCards(cards.filter((card) => card.id !== cardId));
    if (selectedCard === cardId) {
      setSelectedCard(cards[0].id);
    }
  };

  const handleSelectCard = (cardId: React.SetStateAction<number>) => {
    setSelectedCard(cardId);
  };

  const renderCardIcon = (type: string) => {
    if (type === 'visa') {
      return (
        <View style={styles.cardIconContainer}>
          <Text style={styles.cardIconText}>VISA</Text>
        </View>
      );
    }
    return (
      <View style={styles.mastercardIcon}>
        <View style={[styles.circle, styles.circleOrange]} />
        <View style={[styles.circle, styles.circleYellow]} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#EAF4F4" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <TouchableOpacity style={styles.addCardButton}>
            <Text style={styles.addCardText}>Add a card</Text>
            <Ionicons name="add-circle" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.cardsContainer}>
          {cards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.cardItem,
                selectedCard === card.id && styles.cardItemSelected,
              ]}
              onPress={() => handleSelectCard(card.id)}
            >
              {renderCardIcon(card.type)}

              <View style={styles.cardInfo}>
                <View style={styles.cardDetails}>
                  <View>
                    <Text style={styles.cardNumber}>**** {card.lastFour}</Text>
                    <Text style={styles.cardExpiry}>{card.expiry}</Text>
                  </View>
                  {selectedCard === card.id && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultText}>Default</Text>
                      <Ionicons name="checkmark-circle" size={24} color={selectedCard === card.id ? '#3A3A3A' : '#EAF4F4'} />
                    </View>
                  )}
                </View>

                <View style={styles.cardActions}>
                  {selectedCard !== card.id && (
                    <Ionicons
                      name="ellipse-outline"
                      size={24}
                      color="#EAF4F4"
                    />
                  )}
                  <TouchableOpacity
                    onPress={() => handleDeleteCard(card.id)}
                    style={styles.deleteButton}
                  >
                    <Ionicons
                      name="trash"
                      size={24}
                      color={selectedCard === card.id ? '#3A3A3A' : '#EAF4F4'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.continueButton}
        onPress={onContinue}
      >
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(234, 244, 244, 0.1)',
  },
  backButton: {
    marginRight: 8,
  },
  headerTitle: {
    color: '#EAF4F4',
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#EAF4F4',
    fontSize: 24,
    fontWeight: '500',
  },
  addCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    gap: 4,
  },
  addCardText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  cardsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#272828',
    gap: 16,
  },
  cardItemSelected: {
    backgroundColor: '#F3BD55',
  },
  cardIconContainer: {
    width: 24,
    height: 24,
    backgroundColor: '#3A3A3A',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIconText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  mastercardIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  circle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
  },
  circleOrange: {
    backgroundColor: '#FF6B35',
    left: 0,
  },
  circleYellow: {
    backgroundColor: '#F3BD55',
    right: 0,
  },
  cardInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardNumber: {
    color: '#EAF4F4',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardExpiry: {
    color: '#EAF4F4',
    fontSize: 12,
    fontWeight: '400',
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  defaultText: {
    color: '#3A3A3A',
    fontSize: 14,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    padding: 4,
  },
  continueButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#000',
    fontSize: 25,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default PaymentMethod;
