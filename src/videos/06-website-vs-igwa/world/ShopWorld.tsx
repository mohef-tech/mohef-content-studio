import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import type { CamPose, V3 } from './camera';
import { CozyPerson, FigurePose } from './LowPolyFigures';
import { SHOP_PALETTE as P } from './palette';
import { ShopShell } from './ShopShell';
import {
  BubbleSpawn,
  ChatBubbles,
  FloatingPhone3D,
  FloatingPhoneState,
  Label3D,
  Parcels,
  PhoneProp,
} from './ShopLife';

export interface PersonState {
  pos: V3;
  rotY: number;
  pose: FigurePose;
  phoneGlow?: number;
}

export interface WorldState {
  frame: number;
  cam: CamPose;
  bubbles: BubbleSpawn[];
  parcels: number[];
  keeper: PersonState;
  phoneGlow: number;
  customer: PersonState | null;
  floatingPhone: FloatingPhoneState | null;
  labels: { text: string; pos: V3; show: number }[];
}

const CameraDriver: React.FC<{ cam: CamPose }> = ({ cam }) => {
  const { camera } = useThree();
  const apply = () => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.target);
    camera.zoom = cam.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  useEffect(apply);
  apply();
  return null;
};

export const ShopWorld: React.FC<{ state: WorldState }> = ({ state }) => {
  const { cam } = state;
  const camQuat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(
      new THREE.Vector3(...cam.pos),
      new THREE.Vector3(...cam.target),
      new THREE.Vector3(0, 1, 0)
    );
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [cam.pos, cam.target]);

  return (
    <>
      <color attach="background" args={[P.creamWall]} />
      <hemisphereLight args={['#FFF4E2', '#8B745F', 0.62]} />
      <directionalLight
        position={[6.5, 10, 4.2]}
        intensity={1.55}
        color="#FFE9CC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[1.5, 3.5, -6]} intensity={0.5} color="#FFDDA8" />
      <directionalLight position={[-6, 4, 6]} intensity={0.3} color="#EADFD0" />

      <CameraDriver cam={cam} />
      <ShopShell />
      <Parcels frame={state.frame} drops={state.parcels} />
      <CozyPerson
        position={state.keeper.pos}
        rotationY={state.keeper.rotY}
        shirtColor={P.creamLight}
        pantsColor={P.slatePine}
        hairColor={P.oakDark}
        variant="shopkeeper"
        pose={state.keeper.pose}
        leftHand={<PhoneProp glow={state.phoneGlow} />}
      />
      {state.customer && (
        <CozyPerson
          position={state.customer.pos}
          rotationY={state.customer.rotY}
          shirtColor={P.sageMid}
          pantsColor={P.slatePine}
          hairColor={P.slatePine}
          variant="customer"
          pose={state.customer.pose}
          leftHand={
            state.customer.phoneGlow !== undefined && state.customer.phoneGlow > 0.01 ? (
              <PhoneProp glow={state.customer.phoneGlow} />
            ) : undefined
          }
        />
      )}
      <ChatBubbles frame={state.frame} spawns={state.bubbles} camQuat={camQuat} />
      {state.floatingPhone && (
        <FloatingPhone3D state={state.floatingPhone} camQuat={camQuat} frame={state.frame} />
      )}
      {state.labels.map((l) => (
        <Label3D key={l.text} text={l.text} position={l.pos} show={l.show} camQuat={camQuat} />
      ))}
    </>
  );
};
