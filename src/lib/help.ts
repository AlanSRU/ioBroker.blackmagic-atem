// Answer of the message "help" for AI agents and script authors:
// https://github.com/ioBroker/ioBroker.docs/blob/master/docs/en/dev/adapterhelp.md
// Keep it true for the code: onMessage, processCommand and the create*States methods in main.ts.
// test/unit/help.test.js checks the command list, the state names and the line length.

/** A command onMessage answers; write = it changes something */
export interface HelpCommand {
    /** Name of the command, as given to sendTo */
    command: string;
    /** Whether the command changes something */
    write: boolean;
}

/** The commands onMessage answers */
export const COMMANDS: HelpCommand[] = [{ command: 'help', write: false }];

export const HELP = `ioBroker.blackmagic-atem: controls a Blackmagic ATEM video switcher on the local network (UDP port 9910).
An agent can switch program and preview inputs, run cut, auto and fade-to-black transitions, put keyers on air,
route aux outputs, change audio levels, start and stop streaming and recording, control media players and run macros.
The switcher pushes its changes, so the control states follow it live (device.* is read on connect).

Commands (sendTo blackmagic-atem.0):
- help {}: this text; answer {help, commands}
All control is done by writing states with ack false, not by commands.

States (blackmagic-atem.0.*). Indexes count from 0: me0 is M/E 1, dsk0 is DSK 1, aux0 is Aux 1. Which ones exist
depends on the model; device.capabilities (JSON, read-only) lists the counts and features of the configured or
detected model.
- Sources are numeric ATEM input IDs. inputs.input<ID>.longName / shortName (read-only) name every input of the
  switcher, e.g. 1-8 cameras, 0 black, 1000 color bars, 2001-2002 color generators, 3010 media player 1.
- commands.cut, commands.auto (button): cut or auto transition between preview and program on M/E 1.
- commands.ftb (button): toggles fade to black on M/E 1; me0.fadeToBlack.isFullyBlack shows the result.
- me<n>.programInput, me<n>.previewInput (number): the source on program / preview of that M/E.
- me<n>.transitionPosition (0-10000): moves the T-bar; me<n>.inTransition (read-only) is true during a transition.
- me<n>.transition.style: 0 Mix, 1 Dip, 2 Wipe, 3 DVE, 4 Sting (used by the next auto transition).
- me<n>.transition.mixRate, dipRate, wipeRate, dveRate and me<n>.fadeToBlack.rate: durations in frames (1-250).
- me<n>.transition.dipSource (input ID), me<n>.transition.wipePattern (number).
- me<n>.usk<k>.onAir, maskEnabled, flyEnabled (boolean); type: 0 Luma, 1 Chroma, 2 Pattern, 3 DVE;
  fillSource, keySource (input ID). Upstream keyer k of M/E n.
- dsk<n>.onAir, tie, preMultiplied (boolean); rate (frames); fillSource, keySource (input ID);
  dsk<n>.auto (button): runs the downstream key's auto transition.
- aux<n>.source (input ID): the source routed to that aux output.
- audio.master.gain (classic audio: dB, -60 to 6; Fairlight: see below), audio.master.afv (audio follows fade to black).
  Classic audio only: audio.master.balance (-50 to 50), audio.master.afvCrossfade,
  audio.inputs.input<ID>.gain (dB), balance, mixOption (0 off, 1 on, 2 audio follow video).
- audio.monitor.gain, audio.monitor.mute; classic audio also audio.monitor.enabled, solo, dim.
- audio.commands.resetPeaks (button): resets the audio peak meters.
- colorGenerator<n>.hue (0-360 degrees), saturation, luminance (0-100 %).
- streaming.start, streaming.stop (button); streaming.status (read-only): 1 idle, 2 connecting, 4 streaming,
  32 stopping; streaming.duration (s), streaming.cacheUsed (%).
- recording.start, recording.stop, recording.switchDisk (button); recording.status (read-only): 0 idle,
  1 recording, 128 stopping; recording.duration, recording.remainingDiskSpace (s).
- mediaPlayer<n>.sourceType (1 still, 2 clip), stillIndex, clipIndex (from 0), playing, loop (boolean).
- macros.run (0-99): runs that macro slot; macros.slots.<n>.trigger (button) does the same.
  macros.stop, macros.continue (button); macros.loop (boolean); macros.isRunning, isWaiting, runningIndex,
  macros.slots.<n>.name and isUsed are read-only.
- tally.programInputs, tally.previewInputs (read-only): JSON arrays of the input IDs on program / preview of all
  M/Es; input 0 (black) is left out.
- info.connection (read-only): whether the switcher is connected; the adapter reconnects on its own.

A write is ignored while the switcher is not connected (a warning goes to the log). Settings are confirmed: when the
switcher reports the change, the state is written again with ack true. Buttons and macros.run get no confirmation.

How to talk to the user:
- If there are several blackmagic-atem instances, ask which switcher is meant.
- The switcher may be on air. Change program, keyers on air, fade to black, streaming or recording only on the
  user's explicit request; to change the picture, prefer setting preview and then cut or auto.
- Find a source by name in inputs.input<ID>.longName; do not guess input IDs.
- On Fairlight audio models (device.capabilities hasFairlightAudio true) audio.master.gain and audio.monitor.gain
  are the switcher's raw values, not dB: read the current value and ask before changing it.
- commands.ftb toggles: check me0.fadeToBlack.isFullyBlack first and write it only once.
- Errors show in the adapter log. Report what the states show after the change, not only that it was sent.`;
