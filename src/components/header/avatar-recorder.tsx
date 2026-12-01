"use client";

import { Component } from "react";

import { recordAvatarBox } from "@/hooks/use-avatar-flight";

interface AvatarRecorderProps {
  isHomePage: boolean;
}

/**
 * Guarda dónde está el avatar justo antes de que React cambie la página.
 * Es una clase porque solo `getSnapshotBeforeUpdate` se ejecuta antes de tocar el DOM: en la limpieza
 * de un efecto, la cabecera ya ha perdido elementos y el avatar se ha movido.
 */
export class AvatarRecorder extends Component<AvatarRecorderProps> {
  getSnapshotBeforeUpdate(previous: AvatarRecorderProps): null {
    if (previous.isHomePage !== this.props.isHomePage) recordAvatarBox();
    return null;
  }

  // React exige este método junto a getSnapshotBeforeUpdate.
  componentDidUpdate(): void {}

  render(): null {
    return null;
  }
}
