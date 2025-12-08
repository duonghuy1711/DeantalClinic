import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

interface ChatAvatarProps {
  type: 'chatbot' | 'user';
  size?: number;
}

const ChatAvatar: React.FC<ChatAvatarProps> = ({ type, size = 36 }) => {
  const isChatbot = type === 'chatbot';
  
  const avatarStyle = [
    styles.avatar,
    isChatbot ? styles.chatbotAvatar : styles.userAvatar,
    { width: size, height: size, borderRadius: size / 2 }
  ];

  if (isChatbot) {
    return (
      <View style={avatarStyle}>
        <Image 
          source={require('../assets/images/logoAI.png')}
          style={[styles.avatarImage, { width: size * 0.8, height: size * 0.8 }]}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={avatarStyle}>
      <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>
        👨‍⚕️
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  chatbotAvatar: {
    backgroundColor: '#F0F9FF',
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  userAvatar: {
    backgroundColor: '#F0F9FF',
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  avatarText: {
    textAlign: 'center',
  },
  avatarImage: {
    borderRadius: 8,
  },
});

export default ChatAvatar;
