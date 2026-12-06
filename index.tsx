import { UserAreaButton, UserAreaRenderProps } from "@api/UserArea";
import { HeadphonesIcon } from "@components/Icons";
import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";
import { MediaEngineStore, useStateFromStores, VoiceActions } from "@webpack/common";

let silent = false;

function SilentMuteButton({ iconForeground, hideTooltips, nameplate }: UserAreaRenderProps) {
    const active = useStateFromStores([MediaEngineStore], () => MediaEngineStore.isSelfDeaf()) && silent;

    return (
        <UserAreaButton
            tooltipText={hideTooltips ? void 0 : active ? "Quitter le Silent Mute" : "Silent Mute"}
            icon={<HeadphonesIcon className={iconForeground} width={20} height={20} />}
            role="switch"
            aria-checked={active}
            redGlow={active}
            plated={nameplate != null}
            onClick={() => {
                silent = !MediaEngineStore.isSelfDeaf();
                VoiceActions.toggleSelfDeaf();
            }}
        />
    );
}

export default definePlugin({
    name: "SilentMute",
    description: "Ajoute un bouton Silent Mute : les autres te voient mute et en sourdine casque, mais tu entends et tu parles.",
    authors: [Devs.Ven],
    enabledByDefault: true,
    isSilent: () => silent,
    patches: [
        {
            find: '"updateConnectionMuteDeaf"',
            group: true,
            replacement: [
                {
                    match: /(?<=\i=!\i\|\|(\i)\.mute\|\|)\1\.deaf/,
                    replace: "$&&&!$self.isSilent()"
                },
                {
                    match: /(?<=\.setSelfDeaf\()\i\.deaf(?=\))/,
                    replace: "$&&&!$self.isSilent()"
                }
            ]
        }
    ],
    flux: {
        AUDIO_TOGGLE_SELF_DEAF() {
            if (!MediaEngineStore.isSelfDeaf()) silent = false;
        }
    },
    userAreaButton: {
        icon: HeadphonesIcon,
        render: SilentMuteButton
    }
});
