import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { cancelScan, resolveScan } from '../../../services/scanner-callback';

const BARCODE_TYPES = [
  'code128', 'code39', 'code93', 'codabar',
  'ean13', 'ean8', 'upc_a', 'upc_e', 'itf14',
  'qr', 'datamatrix',
] as const;

const CORNER_SIZE = 24;
const CORNER_THICKNESS = 4;
const OVERLAY_COLOR = 'rgba(0,0,0,0.65)';
// Visor ancho y bajo — óptimo para códigos de barras lineales largos
const VIEWFINDER_H = 75;

export default function ScannerScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);
  const [torchOn, setTorchOn] = useState(false);

  // En pantallas tall (20:9 Xiaomi), la cámara 4:3 solo llena ~60% del alto.
  // Solución: hacer el CameraView más ancho que la pantalla (alto × 3/4) para que
  // el preview 4:3 llene exactamente el alto completo. Los bordes laterales se
  // recortan con overflow:hidden en el container.
  const cameraViewWidth = height * (3 / 4);
  const cameraLeftOffset = (width - cameraViewWidth) / 2; // negativo → centrado y sobresale

  // Con la cámara llenando toda la pantalla, el visor se centra sobre la altura total
  const VIEWFINDER_W = Math.round(width * 0.82);
  const topDark = Math.round((height - VIEWFINDER_H) / 2);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission().then(() => setCameraKey(k => k + 1));
    }
  }, [permission]);

  const handleBarcode = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    resolveScan(data.trim().toUpperCase());
    router.back();
  };

  const handleCancel = () => {
    cancelScan();
    router.back();
  };

  if (!permission) {
    return <View style={styles.centered}><Text style={styles.msg}>Verificando permisos...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.msg}>Se necesita permiso de cámara.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Conceder permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false, presentation: 'fullScreenModal' }} />

      <CameraView
        key={cameraKey}
        style={{
          position: 'absolute',
          left: cameraLeftOffset,
          width: cameraViewWidth,
          height,
        }}
        facing="back"
        enableTorch={torchOn}
        barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
        onBarcodeScanned={handleBarcode}
      />

      <View style={[StyleSheet.absoluteFillObject, { pointerEvents: 'none' }]}>
        {/* Oscuro encima del visor */}
        <View style={{ height: topDark, backgroundColor: OVERLAY_COLOR }} />

        {/* Fila del visor: oscuro | ventana transparente | oscuro */}
        <View style={{ flexDirection: 'row', height: VIEWFINDER_H }}>
          <View style={{ flex: 1, backgroundColor: OVERLAY_COLOR }} />
          <View style={{ width: VIEWFINDER_W }}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <View style={{ flex: 1, backgroundColor: OVERLAY_COLOR }} />
        </View>

        {/* Oscuro debajo */}
        <View style={styles.overlayBottom}>
          <Text style={styles.scanHint}>Apunta al código de barras del ONT</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.torchBtn, torchOn && styles.torchBtnOn]}
        onPress={() => setTorchOn(t => !t)}
      >
        <Text style={styles.torchIcon}>🔦</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
        <Text style={styles.cancelText}>✕  Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },

  centered: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  msg: { color: '#fff', fontSize: 15, textAlign: 'center', marginBottom: 20 },
  permBtn: {
    backgroundColor: '#0d6efd',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  permBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  overlayBottom: {
    flex: 1,
    backgroundColor: OVERLAY_COLOR,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 20,
  },
  scanHint: { color: '#fff', fontSize: 14, opacity: 0.85, textAlign: 'center' },

  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: '#fff',
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },

  torchBtn: {
    position: 'absolute',
    top: 48,
    right: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  torchBtnOn: {
    backgroundColor: 'rgba(255,220,50,0.4)',
  },
  torchIcon: { fontSize: 22 },

  cancelBtn: {
    position: 'absolute',
    bottom: 48,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  cancelText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
