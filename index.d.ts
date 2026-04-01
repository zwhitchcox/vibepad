export type VibePadDirection = "left" | "right";

export type VibePadRequest = {
	value: string;
	targetLength: number;
	fillText: string;
	direction: VibePadDirection;
};

export declare const VIBEPAD_MODEL = "gpt-5-mini";

export declare function vibePadStart(
	value: string,
	targetLength: number,
	fillText?: string,
	apiKey?: string,
): Promise<string>;

export declare function vibePadEnd(
	value: string,
	targetLength: number,
	fillText?: string,
	apiKey?: string,
): Promise<string>;

export declare function buildVibePadMessages(request: VibePadRequest): Array<{
	role: "system" | "user";
	content: string;
}>;

export declare function vibePad(request: VibePadRequest, apiKey?: string): Promise<string>;
