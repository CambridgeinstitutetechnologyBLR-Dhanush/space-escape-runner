import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Tuned gameplay dimensions for the framed arena
const ARENA_WIDTH = SCREEN_WIDTH - 36;
const ARENA_HEIGHT = SCREEN_HEIGHT * 0.44;
const SHIP_WIDTH = 44;
const SHIP_HEIGHT = 56;
const ASTEROID_SIZE = 48;
const STEP_SIZE = 38;
const FALL_SPEED = 14;

const HIGH_SCORE_KEY = '@space_escape_runner_v4_highscore';

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // Position ship horizontally constrained within the arena width
  const [shipX, setShipX] = useState(ARENA_WIDTH / 2 - SHIP_WIDTH / 2);
  const shipY = ARENA_HEIGHT - SHIP_HEIGHT - 16;

  const [asteroidX, setAsteroidX] = useState(0);
  const [asteroidY, setAsteroidY] = useState(-ASTEROID_SIZE);

  useEffect(() => {
    loadSavedHighScore();
  }, []);

  const loadSavedHighScore = async () => {
    try {
      const savedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
      if (savedValue !== null) setHighScore(parseInt(savedValue, 10));
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      persistHighScore(score);
    }
  }, [score]);

  const persistHighScore = async (val) => {
    try { await AsyncStorage.setItem(HIGH_SCORE_KEY, val.toString()); } catch (e) { console.error(e); }
  };

  const handleStartMission = () => {
    setScore(0);
    setGameOver(false);
    setShipX(ARENA_WIDTH / 2 - SHIP_WIDTH / 2);
    setAsteroidX(Math.random() * (ARENA_WIDTH - ASTEROID_SIZE));
    setAsteroidY(-ASTEROID_SIZE);
    setIsPlaying(true);
  };

  const handleAbortMission = () => {
    setIsPlaying(false);
    setGameOver(false);
    setScore(0);
    setAsteroidY(-ASTEROID_SIZE);
  };

  const moveLeft = () => setShipX((x) => Math.max(12, x - STEP_SIZE));
  const moveRight = () => setShipX((x) => Math.min(ARENA_WIDTH - SHIP_WIDTH - 12, x + STEP_SIZE));

  useEffect(() => {
    if (!isPlaying) return;

    const engineTick = setInterval(() => {
      setAsteroidY((currentY) => {
        const nextY = currentY + FALL_SPEED;

        const isColliding =
          shipX < asteroidX + ASTEROID_SIZE &&
          shipX + SHIP_WIDTH > asteroidX &&
          shipY < nextY + ASTEROID_SIZE &&
          shipY + SHIP_HEIGHT > nextY;

        if (isColliding) {
          setIsPlaying(false);
          setGameOver(true);
          return currentY;
        }

        if (nextY > ARENA_HEIGHT) {
          setScore((s) => s + 1);
          setAsteroidX(Math.random() * (ARENA_WIDTH - ASTEROID_SIZE));
          return -ASTEROID_SIZE;
        }

        return nextY;
      });
    }, 30);

    return () => clearInterval(engineTick);
  }, [isPlaying, shipX, asteroidX]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Ambient Background Glows */}
      <View style={styles.ambientCyanGlow} />
      <View style={styles.ambientPinkGlow} />

      {/* Header Branding (Strictly Exact Names) */}
      <View style={styles.headerContainer}>
        <Text style={styles.brandSub}>NEON ARCADE</Text>
        <Text style={styles.mainTitle}>SPACE ESCAPE</Text>
        <Text style={styles.runnerTitle}>RUNNER</Text>
      </View>

      {/* Score & Telemetry Dashboard Card */}
      <View style={styles.dashboardCard}>
        <View style={styles.telemetrySection}>
          <Text style={styles.dashboardLabel}>SCORE</Text>
          <Text style={styles.dashboardValue}>{score}</Text>
        </View>
        <View style={styles.dashboardDivider} />
        <View style={styles.telemetrySection}>
          <Text style={[styles.dashboardLabel, styles.goldLabel]}>🏆 HIGH SCORE</Text>
          <Text style={[styles.dashboardValue, styles.goldValue]}>{highScore}</Text>
        </View>
      </View>

      {/* Status Pill Badge (Strictly Exact Names) */}
      <View style={[styles.statusBadge, gameOver && styles.statusBadgeFailure]}>
        <Text style={[styles.statusText, gameOver && styles.statusTextFailure]}>
          {isPlaying ? '● ESCAPING ASTEROIDS...' : gameOver ? '● SYSTEM FAILURE' : '● READY FOR LAUNCH'}
        </Text>
      </View>

      {/* Enclosed Game Arena View Layer */}
      <View style={styles.gameArenaBox}>
        {/* Render Asteroid Inside Arena */}
        {(isPlaying || gameOver) && (
          <View style={[styles.asteroidContainer, { left: asteroidX, top: asteroidY }]}>
            <View style={styles.craterA} />
            <View style={styles.craterB} />
          </View>
        )}

        {/* Render Spaceship Inside Arena */}
        <View style={[styles.spaceshipMasterContainer, { left: shipX, top: shipY }]}>
          <View style={styles.wingLeft} />
          <View style={styles.hullCore}>
            <View style={styles.cockpitCanopy} />
          </View>
          <View style={styles.wingRight} />
          {isPlaying && <View style={styles.thrusterFlame} />}
        </View>

        {/* Mission Failed Modal Card Overlay inside Arena (Strictly Exact Names) */}
        {gameOver && (
          <View style={styles.gameOverModalContainer}>
            <View style={styles.gameOverCard}>
              <View style={styles.alertIconBadge}>
                <Text style={styles.alertIconGlyph}>!</Text>
              </View>
              <Text style={styles.gameOverTitle}>MISSION FAILED</Text>
              <Text style={styles.gameOverSub}>VESSEL COLLIDED WITH AN ASTEROID</Text>

              <View style={styles.finalScoreBox}>
                <Text style={styles.finalScoreLabel}>FINAL SCORE</Text>
                <Text style={styles.finalScoreValue}>{score}</Text>
              </View>

              <TouchableOpacity 
                style={styles.modalRelaunchButton} 
                onPress={handleStartMission}
                activeOpacity={0.8}
              >
                <Text style={styles.modalRelaunchText}>RE-LAUNCH MISSION</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Flight Control Deck & Action Buttons */}
      <View style={styles.bottomControlDeck}>
        <View style={styles.flightDeckInputControlTray}>
          <TouchableOpacity 
            style={[styles.tactileControlButton, !isPlaying && styles.disabledButton]} 
            onPress={moveLeft} 
            disabled={!isPlaying}
            activeOpacity={0.6}
          >
            <Text style={styles.tactileControlGlyph}>← LEFT</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tactileControlButton, !isPlaying && styles.disabledButton]} 
            onPress={moveRight} 
            disabled={!isPlaying}
            activeOpacity={0.6}
          >
            <Text style={styles.tactileControlGlyph}>RIGHT →</Text>
          </TouchableOpacity>
        </View>

        {!isPlaying && !gameOver ? (
          <TouchableOpacity style={styles.actionCyanButton} onPress={handleStartMission} activeOpacity={0.8}>
            <Text style={styles.actionCyanText}>START MISSION</Text>
          </TouchableOpacity>
        ) : isPlaying ? (
          <TouchableOpacity style={styles.actionAbortButton} onPress={handleAbortMission} activeOpacity={0.8}>
            <Text style={styles.actionAbortText}>ABORT MISSION</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.actionPinkButton} onPress={handleStartMission} activeOpacity={0.8}>
            <Text style={styles.actionPinkText}>RE-LAUNCH MISSION</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Footer Watermark (Strictly Exact Names) */}
      <Text style={styles.footerWatermark}>v1.4.0 · Made with Expo & React Native</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07060E',
    alignItems: 'center',
    paddingTop: 45,
  },
  ambientCyanGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0, 240, 255, 0.04)',
    left: -80,
    top: 10,
  },
  ambientPinkGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(255, 0, 85, 0.04)',
    right: -80,
    top: '40%',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8A8FAD',
    letterSpacing: 4,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#00F0FF',
    letterSpacing: 3,
  },
  runnerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FF0055',
    letterSpacing: 6,
    marginTop: -4,
  },
  dashboardCard: {
    flexDirection: 'row',
    width: ARENA_WIDTH,
    backgroundColor: '#11101D',
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  telemetrySection: {
    flex: 1,
    alignItems: 'center',
  },
  dashboardDivider: {
    width: 1,
    height: '60%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dashboardLabel: {
    color: '#7A7D9A',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  goldLabel: {
    color: '#E6B800',
  },
  dashboardValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  goldValue: {
    color: '#FFD700',
  },
  statusBadge: {
    backgroundColor: '#11101D',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: -14,
    zIndex: 10,
  },
  statusBadgeFailure: {
    backgroundColor: '#260A18',
    borderColor: 'rgba(255, 0, 85, 0.3)',
  },
  statusText: {
    color: '#A0A4C0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  statusTextFailure: {
    color: '#FF0055',
  },
  gameArenaBox: {
    width: ARENA_WIDTH,
    height: ARENA_HEIGHT,
    backgroundColor: '#0B0A14',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    marginTop: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  asteroidContainer: {
    position: 'absolute',
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    backgroundColor: '#2A2836',
    borderRadius: ASTEROID_SIZE / 2,
    borderWidth: 1.5,
    borderColor: '#4E4B61',
  },
  craterA: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1B1A24',
    top: 10,
    left: 12,
  },
  craterB: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#1B1A24',
    bottom: 10,
    right: 10,
  },
  spaceshipMasterContainer: {
    position: 'absolute',
    width: SHIP_WIDTH,
    height: SHIP_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  hullCore: {
    width: 22,
    height: 46,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    alignItems: 'center',
    paddingTop: 10,
    zIndex: 2,
  },
  cockpitCanopy: {
    width: 8,
    height: 12,
    backgroundColor: '#00F0FF',
    borderRadius: 3,
  },
  wingLeft: {
    width: 11,
    height: 24,
    backgroundColor: '#FF0055',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 2,
  },
  wingRight: {
    width: 11,
    height: 24,
    backgroundColor: '#FF0055',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 2,
  },
  thrusterFlame: {
    position: 'absolute',
    bottom: -12,
    left: SHIP_WIDTH / 2 - 5,
    width: 10,
    height: 12,
    backgroundColor: '#FF6600',
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  gameOverModalContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7, 6, 14, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 20,
  },
  gameOverCard: {
    width: '100%',
    backgroundColor: '#120A18',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FF0055',
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  alertIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 0, 85, 0.15)',
    borderWidth: 1.5,
    borderColor: '#FF0055',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertIconGlyph: {
    color: '#FF0055',
    fontSize: 20,
    fontWeight: '900',
  },
  gameOverTitle: {
    color: '#FF0055',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
  },
  gameOverSub: {
    color: '#8A8FAD',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 4,
    marginBottom: 16,
  },
  finalScoreBox: {
    width: '100%',
    backgroundColor: '#1A1124',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  finalScoreLabel: {
    color: '#8A8FAD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  finalScoreValue: {
    color: '#00F0FF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 2,
  },
  modalRelaunchButton: {
    width: '100%',
    backgroundColor: '#FF0055',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalRelaunchText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  bottomControlDeck: {
    width: ARENA_WIDTH,
    marginTop: 16,
  },
  flightDeckInputControlTray: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tactileControlButton: {
    backgroundColor: '#11101D',
    paddingVertical: 16,
    width: '48%',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  disabledButton: {
    opacity: 0.2,
  },
  tactileControlGlyph: {
    color: '#8A8FAD',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  actionCyanButton: {
    width: '100%',
    backgroundColor: '#00F0FF',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionCyanText: {
    color: '#07060E',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
  actionPinkButton: {
    width: '100%',
    backgroundColor: '#FF0055',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionPinkText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
  actionAbortButton: {
    width: '100%',
    backgroundColor: '#11101D',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionAbortText: {
    color: '#8A8FAD',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  footerWatermark: {
    color: '#4E4B61',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 16,
  },
});