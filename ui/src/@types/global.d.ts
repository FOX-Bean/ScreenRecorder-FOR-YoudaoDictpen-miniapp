declare module 'global' {
    interface TextEditFinishedHandler {
        on(callback: (uuid: string, jsonData: string) => void): void;
        off(callback: (uuid: string, jsonData: string) => void): void;
    }

    export class Global {
        startTextEdit(configJson: string): string;
        closeTextEdit(uuid: string): void;
        textEditFinished: TextEditFinishedHandler;
    }

    const _default: { Global: typeof Global };
    export default _default;
}