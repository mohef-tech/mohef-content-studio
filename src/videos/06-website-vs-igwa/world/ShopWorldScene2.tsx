import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { QuestionBubbleSpawn } from '../scene2Timeline';
import type { CamPose, V3 } from './camera';
import { ClutteredCatalogLeft, QuestionBubbles } from './CatalogScene2';
import { CozyPerson, FigurePose } from './LowPolyFigures';
import { SHOP_PALETTE as P } from './palette';
import { Label3D, PhoneProp } from './ShopLife';
import { ShopShell } from './ShopShell';

export interface Scene2Person {
  id: string;
  pos: V3;
  rotY: number;
  pose: FigurePose;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  phoneGlow?: number;
}

export interface Scene2WorldState {
  frame: number;
  cam: CamPose;
  keeper: { pos: V3; rotY: number; pose: FigurePose; phoneGlow: number };
  customers: Scene2Person[];
  questionBubbles: QuestionBubbleSpawn[];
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

export const ShopWorldScene2: React.FC<{ state: Scene2WorldState }> = ({ state }) => {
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
      <ClutteredCatalogLeft frame={state.frame} />

      <CozyPerson
        position={state.keeper.pos}
        rotationY={state.keeper.rotY}
        shirtColor={P.creamLight}
        pantsColor={P.slatePine}
        hairColor={P.oakDark}
        variant="shopkeeper"
        pose={state.keeper.pose}
        leftHand={<PhoneProp glow={state.keeper.phoneGlow} />}
      />

      {state.customers.map((c) => (
        <CozyPerson
          key={c.id}
          position={c.pos}
          rotationY={c.rotY}
          shirtColor={c.shirtColor}
          pantsColor={c.pantsColor}
          hairColor={c.hairColor}
          variant="customer"
          pose={c.pose}
          leftHand={
            c.phoneGlow !== undefined && c.phoneGlow > 0.01 ? (
              <PhoneProp glow={c.phoneGlow} />
            ) : undefined
          }
        />
      ))}

      <QuestionBubbles frame={state.frame} spawns={state.questionBubbles} camQuat={camQuat} />
      {state.labels.map((l) => (
        <Label3D key={l.text} text={l.text} position={l.pos} show={l.show} camQuat={camQuat} />
      ))}
    </>
  );
};
