import { Link } from "react-router-dom";
import { Breadcrumb } from 'react-bootstrap';
import type BreadcrumbElem from "../../model/BreadcrumbElem";

interface BreadcrumbsProps {
      elems: BreadcrumbElem[];
      className?: string;
}

function Breadcrumbs(props: BreadcrumbsProps) {

//    useEffect(() => {
//          console.log(`You changed the page to: ${location.pathname}`);
//    }, [location]);

  return (<Breadcrumb className={props.className}>
    <Breadcrumb.Item key="1" linkAs={Link} linkProps={{ to: "/" }}>Home</Breadcrumb.Item>
    {props.elems.map((value: BreadcrumbElem, index: number) => {
          return <Breadcrumb.Item key={index + 1} {...(value.active ? {active: true} : {})}
            linkAs={Link} linkProps={{ to: value.link }}>{value.text}</Breadcrumb.Item>;
        })}
  </Breadcrumb>);
}

export default Breadcrumbs;
