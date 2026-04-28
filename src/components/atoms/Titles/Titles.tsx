type TitleVariants = 'default' | 'primary' | 'secondary' | 'auxiliary'; 
interface TitleProps {
    value: string;
    className: string;
    variant: TitleVariants;  
}
function Title (props: TitleProps) {
    const {value, className, variant} = props;
    const variants:Record<TitleVariants, string>= {
        default: 'bg-primary text-lg font-normal text-center',
        primary: 'bg-primary text-lg font-normal text-center',
        secondary: 'bg-primary text-lg font-normal text-center',
        auxiliary: 'bg-primary text-lg font-normal text-center'        
    }
    return(
        <h1 className={ variants[variant] + className}>
            {value}
        </h1>
    )
}

export default Title;