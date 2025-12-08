import { Dimensions, StyleSheet, Platform } from 'react-native';
import { ms, scale, verticalScale } from '../../utils/scale';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  avatar: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
  },
  userName: {
    fontSize: ms(22),
    fontWeight: '600',
    color: '#000',
    lineHeight: Platform.OS === 'ios' ? 28 : ms(28),
  },
  userMessage: {
    fontSize: ms(15),
    color: '#666',
    marginTop: Platform.OS === 'ios' ? 4 : 6,
    lineHeight: Platform.OS === 'ios' ? 20 : ms(20),
  },
  swiperWrapper: {
    marginTop: Platform.OS === 'ios' ? 16 : 20,
    height: Platform.OS === 'ios' ? 200 : verticalScale(220),
    marginBottom: 12,
  },
  bannerContainer: {
    flexDirection: 'row',
    borderRadius: 24,
    padding: Platform.OS === 'ios' ? 20 : scale(24),
    marginHorizontal: 16,
    height: Platform.OS === 'ios' ? 180 : verticalScale(200),
    overflow: 'visible',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: Platform.OS === 'ios' ? 4 : 6 },
    shadowOpacity: Platform.OS === 'ios' ? 0.15 : 0.2,
    shadowRadius: Platform.OS === 'ios' ? 10 : 12,
    elevation: Platform.OS === 'android' ? 8 : 0,
    position: 'relative',
  },
  bannerImageWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderRadius: 24,
  },
  bannerText: {
    color: '#fff',
    fontSize: Platform.OS === 'ios' ? 24 : ms(26),
    fontWeight: '800',
    lineHeight: Platform.OS === 'ios' ? 32 : 36,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: Platform.OS === 'ios' ? 6 : 8,
    letterSpacing: Platform.OS === 'ios' ? 0.3 : 0.5,
    marginBottom: Platform.OS === 'ios' ? 10 : 8,
  },
  bannerImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0.18,
  },
  bookButton: {
    marginTop: Platform.OS === 'ios' ? 14 : 12,
    backgroundColor: '#fff',
    paddingVertical: Platform.OS === 'ios' ? 10 : verticalScale(14),
    paddingHorizontal: Platform.OS === 'ios' ? 18 : scale(24),
    borderRadius: Platform.OS === 'ios' ? 16 : scale(18),
    alignSelf: 'flex-start',
    shadowColor: '#00b4d8',
    shadowOffset: { width: 0, height: Platform.OS === 'ios' ? 3 : 4 },
    shadowOpacity: Platform.OS === 'ios' ? 0.25 : 0.3,
    shadowRadius: Platform.OS === 'ios' ? 6 : 8,
    elevation: Platform.OS === 'android' ? 6 : 0,
    borderWidth: Platform.OS === 'ios' ? 1.5 : 2,
    borderColor: 'rgba(255,255,255,0.5)',
    minWidth: 140,
  },
  bookButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonText: {
    color: '#00b4d8',
    fontSize: Platform.OS === 'ios' ? 16 : ms(17),
    fontWeight: '700',
    letterSpacing: Platform.OS === 'ios' ? 0.5 : 0.8,
  },

  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  categoryItem: {
    alignItems: 'center',
    width: (width - 90) / 4,
  },
  categoryIconWrapper: {
    backgroundColor: '#fff',
    padding: scale(18),
    borderRadius: scale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  categoryIcon: {
    width: scale(50),
    height: scale(50),
    marginBottom: 0,
  },
  categoryLabel: {
    fontSize: ms(13),
    textAlign: 'center',
    color: '#000',
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: ms(20),
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  viewAll: {
    fontSize: ms(16),
    color: 'black',
    fontWeight: '600',
  },
  
  // Thêm styles cho loading
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: ms(14),
    color: '#666',
  },
  
  // Chatbot button styles
  chatbotButton: {
    position: 'absolute',
    right: Platform.OS === 'ios' ? 20 : scale(20),
    width: Platform.OS === 'ios' ? 56 : scale(56),
    height: Platform.OS === 'ios' ? 56 : scale(56),
    borderRadius: Platform.OS === 'ios' ? 28 : scale(28),
    backgroundColor: '#00b4d8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00b4d8',
    shadowOffset: {
      width: 0,
      height: Platform.OS === 'ios' ? 4 : 6,
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.35 : 0.45,
    shadowRadius: Platform.OS === 'ios' ? 10 : 14,
    elevation: Platform.OS === 'android' ? 12 : 0,
    borderWidth: Platform.OS === 'ios' ? 2.5 : 3,
    borderColor: 'rgba(255,255,255,0.4)',
    zIndex: 1000,
  },
  chatbotButtonContent: {
    width: '100%',
    height: '100%',
    borderRadius: Platform.OS === 'ios' ? 28 : scale(28),
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Search bar styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: Platform.OS === 'ios' ? 12 : scale(14),
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(18),
    paddingVertical: Platform.OS === 'ios' ? 0 : 0,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    minHeight: Platform.OS === 'ios' ? 48 : scale(50),
  },
  searchIcon: {
    marginRight: Platform.OS === 'ios' ? 10 : scale(12),
  },
  searchInput: {
    flex: 1,
    fontSize: Platform.OS === 'ios' ? 15 : ms(16),
    color: '#000',
    paddingVertical: Platform.OS === 'ios' ? 12 : verticalScale(14),
  },
  searchClearButton: {
    marginLeft: Platform.OS === 'ios' ? 8 : scale(10),
    padding: 4,
  },
});

export default styles;