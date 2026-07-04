import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Extract precise display values for crisp, edge-to-edge bounding
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Game Engine Tuning & Geometry Constants
const SHIP_WIDTH = 60;
const SHIP_HEIGHT = 45;
const ASTEROID_SIZE = 50;
const STEP_SIZE = 35; 
const FALL_SPEED = 14;

// Unique Local Hard-Drive Storage Key 
const HIGH_SCORE_KEY = '@space_escape_runner_v1_highscore';

export default function App() {
  // Application State Matrices
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // Spaceship Position Matrix (X axis moves, Y axis remains anchored above controls)
  const [shipX, setShipX] = useState(SCREEN_WIDTH / 2 - SHIP_WIDTH / 2);
  const shipY = SCREEN_HEIGHT - 170;

  // Falling Hazard Coordinates
  const [asteroidX, setAsteroidX] = useState(0);
  const [asteroidY, setAsteroidY] = useState(-ASTEROID_SIZE);

  // --- 1. LIFE CYCLE LOGIC: MOUNTING & BOOTING ---
  useEffect(() => {
    loadSavedHighScore();
  }, []);

  const loadSavedHighScore = async () => {
    try {
      const savedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
      if (savedValue !== null) {
        setHighScore(parseInt(savedValue, 10));
      }
    } catch (error) {
      console.error('Failed to pull high score from storage:', error);
    }
  };

  // --- 2. HIGH SCORE TRACKER ---
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      persistHighScore(score);
    }
  }, [score]);

  const persistHighScore = async (currentTopScore) => {
    try {
      await AsyncStorage.setItem(HIGH_SCORE_KEY, currentTopScore.toString());
    } catch (error) {
      console.error('Failed to write high score to hardware:', error);
    }
  };

  // --- 3. HARD RESTART & ENGAGEMENT ROUTINES ---
  const handleGameInitialization = () => {
    // Structural Reset: Return memory cells cleanly to default parameters
    setScore(0);
    setGameOver(false);
    setShipX(SCREEN_WIDTH / 2 - SHIP_WIDTH / 2);
    
    // Seed and spawn the first hazard trajectory immediately above bounds
    const startingX = Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE);
    setAsteroidX(startingX);
    setAsteroidY(-ASTEROID_SIZE);

    // Ignite the clock engine
    setIsPlaying(true);
  };

  // --- 4. FLIGHT MANUAL CONTROLS ---
  const commandLeftThrust = () => {
    setShipX((currentX) => Math.max(10, currentX - STEP_SIZE));
  };

  const commandRightThrust = () => {
    const maximumRightBoundary = SCREEN_WIDTH - SHIP_WIDTH - 10;
    setShipX((currentX) => Math.min(maximumRightBoundary, currentX + STEP_SIZE));
  };

  // --- 5. CORE TICK ENGINE (LOOP) ---
  useEffect(() => {
    if (!isPlaying) return;

    const engineTick = setInterval(() => {
      setAsteroidY((currentY) => {
        const calculatedNextY = currentY + FALL_SPEED;

        // Collision Logic Matrix (AABB Framework)
        const checkCollisionOverlap =
          shipX < asteroidX + ASTEROID_SIZE &&
          shipX + SHIP_WIDTH > asteroidX &&
          shipY < calculatedNextY + ASTEROID_SIZE &&
          shipY + SHIP_HEIGHT > calculatedNextY;

        if (checkCollisionOverlap) {
          setIsPlaying(false);
          setGameOver(true);
          return currentY; // Freeze execution vectors immediately
        }

        // Boundary Sweep: Hazard clear of field
        if (calculatedNextY > SCREEN_HEIGHT) {
          setScore((currentScore) => currentScore + 1);
          setAsteroidX(Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE));
          return -ASTEROID_SIZE; // Re-index back to ceiling
        }

        return calculatedNextY;
      });
    }, 30); // ~33Hz Frequency refresh map

    return () => clearInterval(engineTick);
  }, [isPlaying, shipX, asteroidX]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header Space branding */}
      <View style={styles.headerContainer}>
        <Text style={styles.mainTitle}>SPACE ESCAPE</Text>
        <Text style={styles.subTitle}>RUNNER ENGINE</Text>
      </View>

      {/* Futuristic Telemetry Scoreboard HUD */}
      <View style={styles.hudTelemetryContainer}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>SCORE</Text>
          <Text style={styles.telemetryValue}>{score}</Text>
        </View>
        <View style={[styles.telemetryCard, styles.goldTelemetryCard]}>
          <Text style={[styles.telemetryLabel, styles.goldLabel]}>BEST RECORD</Text>
          <Text style={[styles.telemetryValue, styles.goldValue]}>{highScore}</Text>
        </View>
      </View>

      {/* Render Arena Layer */}
      <View style={styles.gameArenaViewLayer}>
        {/* Render Falling Asteroid */}
        {(isPlaying || gameOver) && (
          <View style={[styles.hazardAsteroidElement, { left: asteroidX, top: asteroidY }]}>
            <View style={styles.asteroidCoreVisual} />
          </View>
        )}

        {/* Render Structural Vector Ship */}
        <View style={[styles.spaceshipMasterContainer, { left: shipX, top: shipY }]}>
          <View style={styles.thrusterWingLeft} />
          <View style={styles.centralFuselageHull}>
            <View style={styles.cockpitCanopyGlass} />
            <View style={styles.engineCoreGlow} />
          </View>
          <View style={styles.thrusterWingRight} />
        </View>
      </View>

      {/* Overlay Game Over Command Module */}
      {gameOver && (
        <View style={styles.modalTerminationOverlayBox}>
          <Text style={styles.terminationHeader}>SYSTEM CRASH</Text>
          <Text style={styles.terminationMetric}>FLIGHT SCORE: {score}</Text>
          <TouchableOpacity style={styles.actionRebootButton} onPress={handleGameInitialization}>
            <Text style={styles.actionRebootText}>REBOOT FLIGHT</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action Input Management Tray */}
      {!isPlaying && !gameOver ? (
        <TouchableOpacity style={styles.actionLaunchButton} onPress={handleGameInitialization}>
          <Text style={styles.actionLaunchText}>LAUNCH MISSION</Text>
        </TouchableOpacity>
      ) : isPlaying ? (
        <View style={styles.flightDeckInputControlTray}>
          <TouchableOpacity style={styles.tactileControlAction} onPress={commandLeftThrust} activeOpacity={0.7}>
            <Text style={styles.tactileControlGlyph}>◀ THRUST L</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tactileControlAction} onPress={commandRightThrust} activeOpacity={0.7}>
            <Text style={styles.tactileControlGlyph}>THRUST R ▶</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#060709', // Deep dark cosmic backdrop
    alignItems: 'center',
    paddingTop: 60,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: '#66FCF1',
    letterSpacing: 6,
    textShadowColor: 'rgba(102, 252, 241, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#45A29E',
    letterSpacing: 4,
    marginTop: -2,
  },
  hudTelemetryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    zIndex: 10,
  },
  telemetryCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#0F131A',
    paddingVertical: 12,
    marginHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#1F2833',
  },
  goldTelemetryCard: {
    borderColor: '#D4AF37', // Polished arcade gold border
    backgroundColor: '#16140E',
  },
  telemetryLabel: {
    color: '#8B949E',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 2,
  },
  goldLabel: {
    color: '#BA9624',
  },
  telemetryValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    fontFamily: 'Platform',
  },
  goldValue: {
    color: '#F1C40F',
  },
  gameArenaViewLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    zIndex: -1,
  },
  hazardAsteroidElement: {
    position: 'absolute',
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    backgroundColor: '#2A1A1A',
    borderRadius: ASTEROID_SIZE / 2,
    borderWidth: 2,
    borderColor: '#E74C3C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF0000',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    shadowOpacity: 0.6,
  },
  asteroidCoreVisual: {
    width: '60%',
    height: '60%',
    backgroundColor: '#C0392B',
    borderRadius: 8,
    transform: [{ rotate: '45deg' }],
  },
  spaceshipMasterContainer: {
    position: 'absolute',
    width: SHIP_WIDTH,
    height: SHIP_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  thrusterWingLeft: {
    width: 10,
    height: 28,
    backgroundColor: '#1F2833',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 4,
    borderLeftWidth: 2,
    borderColor: '#45A29E',
  },
  thrusterWingRight: {
    width: 10,
    height: 28,
    backgroundColor: '#1F2833',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 4,
    borderRightWidth: 2,
    borderColor: '#45A29E',
  },
  centralFuselageHull: {
    width: 32,
    height: SHIP_HEIGHT,
    backgroundColor: '#1F2833',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderWidth: 2,
    borderColor: '#66FCF1',
    alignItems: 'center',
    paddingTop: 6,
  },
  cockpitCanopyGlass: {
    width: 14,
    height: 16,
    backgroundColor: '#0B0C10',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#45A29E',
  },
  engineCoreGlow: {
    width: 8,
    height: 4,
    backgroundColor: '#66FCF1',
    position: 'absolute',
    bottom: 2,
    borderRadius: 2,
  },
  modalTerminationOverlayBox: {
    position: 'absolute',
    top: '35%',
    backgroundColor: 'rgba(15, 19, 26, 0.96)',
    paddingVertical: 30,
    paddingHorizontal: 45,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E74C3C',
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    shadowOpacity: 0.5,
  },
  terminationHeader: {
    color: '#E74C3C',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
  },
  terminationMetric: {
    color: '#ECF0F1',
    fontSize: 16,
    fontWeight: '600',
    marginVertical: 14,
    letterSpacing: 1,
  },
  actionRebootButton: {
    backgroundColor: '#E74C3C',
    paddingHorizontal: 35,
    paddingVertical: 14,
    borderRadius: 25,
    marginTop: 6,
  },
  actionRebootText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  actionLaunchButton: {
    position: 'absolute',
    bottom: 65,
    backgroundColor: '#66FCF1',
    paddingHorizontal: 55,
    paddingVertical: 18,
    borderRadius: 35,
    shadowColor: '#66FCF1',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 15,
    shadowOpacity: 0.4,
  },
  actionLaunchText: {
    color: '#060709',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  },
  flightDeckInputControlTray: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 45,
    width: '90%',
    justifyContent: 'space-between',
  },
  tactileControlAction: {
    backgroundColor: '#0F131A',
    paddingVertical: 20,
    width: '47%',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#1F2833',
  },
  tactileControlGlyph: {
    color: '#66FCF1',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
  },
});