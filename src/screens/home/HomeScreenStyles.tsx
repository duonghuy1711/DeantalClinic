import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  userMessage: {
    fontSize: 14,
    color: 'gray',
    marginTop: 4,
  },
  swiperWrapper: {
    marginTop: 20,
    height: 150,
  },
  bannerContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    height: 130,
    overflow: 'hidden',
  },
  bannerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bannerImage: {
    width: 80,
    height: 80,
    alignSelf: 'center',
  },
  bookButton: {
    marginTop: 10,
    backgroundColor: '#000',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  categoryItem: {
    alignItems: 'center',
    width: (width - 90) / 4, // 16*2 padding + 4 items
  },
  categoryIconWrapper: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    marginBottom: 0,
  },
  categoryLabel: {
    fontSize: 12,
    textAlign: 'center',
    color: '#000',
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  },
  categoryHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  viewAll: {
    fontSize: 15,
    color: 'black',
    fontWeight: '500',
  },
});

export default styles;