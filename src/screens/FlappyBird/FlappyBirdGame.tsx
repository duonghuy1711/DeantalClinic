import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  TouchableOpacity,
  Animated,
  PanResponder,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Game constants
const BIRD_SIZE = 40;
const PIPE_WIDTH = 60;
const PIPE_GAP = 200;
const GRAVITY = 0.6;
const JUMP_STRENGTH = -12;
const PIPE_SPEED = 3;
const GROUND_HEIGHT = 100;

interface Pipe {
  id: number;
  x: number;
  topHeight: number;
  bottomHeight: number;
  passed: boolean;
}

interface GameState {
  bird: {
    y: number;
    velocity: number;
  };
  pipes: Pipe[];
  score: number;
  gameOver: boolean;
  gameStarted: boolean;
}

const FlappyBirdGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    bird: {
      y: SCREEN_HEIGHT / 2,
      velocity: 0,
    },
    pipes: [],
    score: 0,
    gameOver: false,
    gameStarted: false,
  });

  const gameLoopRef = useRef<NodeJS.Timeout>();
  const pipeIdRef = useRef(0);
  const birdRotation = useRef(new Animated.Value(0)).current;

  // Generate a new pipe
  const generatePipe = (x: number): Pipe => {
    const topHeight = Math.random() * (SCREEN_HEIGHT - PIPE_GAP - GROUND_HEIGHT - 100) + 50;
    const bottomHeight = SCREEN_HEIGHT - topHeight - PIPE_GAP - GROUND_HEIGHT;
    
    return {
      id: pipeIdRef.current++,
      x,
      topHeight,
      bottomHeight,
      passed: false,
    };
  };

  // Check collision between bird and pipes
  const checkCollision = (bird: { y: number }, pipes: Pipe[]): boolean => {
    const birdLeft = SCREEN_WIDTH / 2 - BIRD_SIZE / 2;
    const birdRight = SCREEN_WIDTH / 2 + BIRD_SIZE / 2;
    const birdTop = bird.y;
    const birdBottom = bird.y + BIRD_SIZE;

    // Check ground collision
    if (birdBottom >= SCREEN_HEIGHT - GROUND_HEIGHT) {
      return true;
    }

    // Check ceiling collision
    if (birdTop <= 0) {
      return true;
    }

    // Check pipe collision
    for (const pipe of pipes) {
      const pipeLeft = pipe.x;
      const pipeRight = pipe.x + PIPE_WIDTH;

      if (birdRight > pipeLeft && birdLeft < pipeRight) {
        if (birdTop < pipe.topHeight || birdBottom > SCREEN_HEIGHT - pipe.bottomHeight - GROUND_HEIGHT) {
          return true;
        }
      }
    }

    return false;
  };

  // Start the game
  const startGame = () => {
    setGameState({
      bird: {
        y: SCREEN_HEIGHT / 2,
        velocity: 0,
      },
      pipes: [generatePipe(SCREEN_WIDTH)],
      score: 0,
      gameOver: false,
      gameStarted: true,
    });
  };

  // Make bird jump
  const jump = () => {
    if (gameState.gameOver) {
      startGame();
      return;
    }

    if (!gameState.gameStarted) {
      startGame();
      return;
    }

    setGameState(prev => ({
      ...prev,
      bird: {
        ...prev.bird,
        velocity: JUMP_STRENGTH,
      },
    }));

    // Animate bird rotation
    Animated.sequence([
      Animated.timing(birdRotation, {
        toValue: -0.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(birdRotation, {
        toValue: 0.5,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Game loop
  useEffect(() => {
    if (!gameState.gameStarted || gameState.gameOver) {
      return;
    }

    gameLoopRef.current = setInterval(() => {
      setGameState(prev => {
        const newBird = {
          y: prev.bird.y + prev.bird.velocity,
          velocity: prev.bird.velocity + GRAVITY,
        };

        let newPipes = prev.pipes.map(pipe => ({
          ...pipe,
          x: pipe.x - PIPE_SPEED,
        }));

        // Remove pipes that are off screen
        newPipes = newPipes.filter(pipe => pipe.x > -PIPE_WIDTH);

        // Add new pipes
        const lastPipe = newPipes[newPipes.length - 1];
        if (!lastPipe || lastPipe.x < SCREEN_WIDTH - 300) {
          newPipes.push(generatePipe(SCREEN_WIDTH));
        }

        // Update score
        let newScore = prev.score;
        newPipes.forEach(pipe => {
          if (!pipe.passed && pipe.x + PIPE_WIDTH < SCREEN_WIDTH / 2) {
            pipe.passed = true;
            newScore++;
          }
        });

        // Check collision
        const collision = checkCollision(newBird, newPipes);

        return {
          bird: newBird,
          pipes: newPipes,
          score: newScore,
          gameOver: collision,
          gameStarted: !collision,
        };
      });
    }, 16); // ~60 FPS

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameState.gameStarted, gameState.gameOver]);

  // Pan responder for touch controls
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: jump,
  });

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {/* Background */}
      <View style={styles.background} />
      
      {/* Pipes */}
      {gameState.pipes.map(pipe => (
        <React.Fragment key={pipe.id}>
          {/* Top pipe */}
          <View
            style={[
              styles.pipe,
              styles.topPipe,
              {
                left: pipe.x,
                height: pipe.topHeight,
              },
            ]}
          />
          {/* Bottom pipe */}
          <View
            style={[
              styles.pipe,
              styles.bottomPipe,
              {
                left: pipe.x,
                height: pipe.bottomHeight,
                bottom: GROUND_HEIGHT,
              },
            ]}
          />
        </React.Fragment>
      ))}

      {/* Ground */}
      <View style={styles.ground} />

      {/* Bird */}
      <Animated.View
        style={[
          styles.bird,
          {
            top: gameState.bird.y,
            transform: [
              {
                rotate: birdRotation.interpolate({
                  inputRange: [-0.5, 0.5],
                  outputRange: ['-30deg', '30deg'],
                }),
              },
            ],
          },
        ]}
      >
        <Ionicons name="airplane" size={BIRD_SIZE} color="#FFD700" />
      </Animated.View>

      {/* Score */}
      <View style={styles.scoreContainer}>
        <Text style={styles.scoreText}>{gameState.score}</Text>
      </View>

      {/* Game Over Screen */}
      {gameState.gameOver && (
        <View style={styles.gameOverContainer}>
          <View style={styles.gameOverModal}>
            <Text style={styles.gameOverTitle}>Game Over!</Text>
            <Text style={styles.finalScore}>Score: {gameState.score}</Text>
            <TouchableOpacity style={styles.restartButton} onPress={startGame}>
              <Text style={styles.restartButtonText}>Play Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Start Screen */}
      {!gameState.gameStarted && !gameState.gameOver && (
        <View style={styles.startContainer}>
          <View style={styles.startModal}>
            <Text style={styles.gameTitle}>Flappy Bird</Text>
            <Text style={styles.instructions}>Tap to jump!</Text>
            <TouchableOpacity style={styles.startButton} onPress={startGame}>
              <Text style={styles.startButtonText}>Start Game</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'linear-gradient(180deg, #87CEEB 0%, #B0E0E6 100%)',
  },
  bird: {
    position: 'absolute',
    left: SCREEN_WIDTH / 2 - BIRD_SIZE / 2,
    width: BIRD_SIZE,
    height: BIRD_SIZE,
    zIndex: 10,
  },
  pipe: {
    position: 'absolute',
    width: PIPE_WIDTH,
    backgroundColor: '#228B22',
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#006400',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  topPipe: {
    top: 0,
  },
  bottomPipe: {
    position: 'absolute',
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: GROUND_HEIGHT,
    backgroundColor: '#8B4513',
    borderTopWidth: 3,
    borderTopColor: '#654321',
  },
  scoreContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'black',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  gameOverContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30,
  },
  gameOverModal: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  gameOverTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF4444',
    marginBottom: 10,
  },
  finalScore: {
    fontSize: 24,
    color: '#333',
    marginBottom: 20,
  },
  restartButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  restartButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  startContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30,
  },
  startModal: {
    backgroundColor: 'white',
    padding: 40,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  gameTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
    textShadowColor: '#FF8C00',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  instructions: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default FlappyBirdGame;