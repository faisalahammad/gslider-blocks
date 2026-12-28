import type { ReactElement } from 'react';
import type { Device, Responsive } from '@Utils/types';

interface ResponsiveTypographyControlProps {
	/** An empty string stands for the font of the theme. */
	fontFamily?: string;
	onChangeFontFamily: ( fontFamily: string ) => void;
	fontWeight?: string;
	onChangeFontWeight: ( fontWeight: string ) => void;
	fontStyle?: string;
	onChangeFontStyle: ( fontStyle: string ) => void;
	textTransform?: string;
	onChangeTextTransform: ( textTransform: string ) => void;
	textDecoration?: string;
	onChangeTextDecoration: ( textDecoration: string ) => void;
	fontSize: Responsive< string >;
	onChangeFontSize: ( fontSize: Responsive< string > ) => void;
	fontSizeUnits: Responsive< string >;
	onChangeFontSizeUnit: ( units: Responsive< string > ) => void;
	lineHeight: Responsive< string >;
	onChangeLineHeight: ( lineHeight: Responsive< string > ) => void;
	lineHeightUnits: Responsive< string >;
	onChangeLineHeightUnit: ( units: Responsive< string > ) => void;
	letterSpacing: Responsive< string >;
	onChangeLetterSpacing: ( letterSpacing: Responsive< string > ) => void;
	letterSpacingUnits: Responsive< string >;
	onChangeLetterSpacingUnit: ( units: Responsive< string > ) => void;
	wordSpacing: Responsive< string >;
	onChangeWordSpacing: ( wordSpacing: Responsive< string > ) => void;
	wordSpacingUnits: Responsive< string >;
	onChangeWordSpacingUnit: ( units: Responsive< string > ) => void;
	deviceType: Device;
	/** Not used by the control. */
	onChangeDeviceType?: ( device: Device ) => void;
}

export default function ResponsiveTypographyControl(
	props: ResponsiveTypographyControlProps
): ReactElement;
