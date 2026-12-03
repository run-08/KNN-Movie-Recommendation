import '../index.css'
export default function Navbar(){
    return (
        <div className="navbar">
            <span className="knn-logo">
                KNN
            </span>
            <div className='nav-elements'>
                <span >Home</span>
                <span>Downloads</span>
                <span>History</span>
                <span>Profile</span>
                <span>FAQ</span>
            </div>
        </div>
    )
}