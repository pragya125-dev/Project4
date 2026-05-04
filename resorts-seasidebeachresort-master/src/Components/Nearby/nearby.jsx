import './nearby.css'
import ombeach from '../../assets/images2/ombeach.jpg'
import mahaganapati from '../../assets/images2/mahaganapati.jpg'
import bhadrakali from '../../assets/images2/bhadrakali.jpg'
import beachtrekking from '../../assets/images2/beachtrekking.jpg'
import cityshopping from '../../assets/images2/cityshopping.jpeg'
import halfmoon from '../../assets/images2/halfmoon.jpg'
import belekanbeach from '../../assets/images2/belekanbeach.jpg'
import Gokarnaabeach from '../../assets/images2/Gokarnaabeach.jpg'
import kotiteertha from '../../assets/images2/kotiteertha.jpg'


function Nearby(){
    return(
        <>
        <main className="container">
            <div className="Areatop">
                <p>Area Guide</p>
            </div>
           
                <p className="near">Near By Place</p>
                <h3 className="heading">Area Guide</h3>
                <p className="information">Gokarna is a pleasant, relaxing place to visit.
                     In this area, you will find a wide array of sightseeing places
                      to visit and admire. Each tourist attraction in Gokarna promises 
                      a unique and lively experience that will leave you in awe for many
                       days to come.</p>
                       <div className="Areabottom">
              
                    
                     <div className="cards">
                                <div className="top">
                                   <img src={ombeach} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1 >Om Beach</h1>
                                    <p>If you’re looking for a place to relax on the beach, Om Beach is the place.
                                 This beautiful beach is shaped like the auspicious
                                  symbol Om and attracts tourists round the year.</p>
                                  <button className='btn'>8km</button>

                                </div>
                            </div>
                        
                             <div className="cards">
                                <div className="top">
                                   <img src={bhadrakali} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Badhrakali temple</h1>
                                    <p>This temple dedicated to the Goddess Uma,
                                 is a popular religious site in Gokarna.</p>
                                  <button className='btn'>6km</button>

                                </div>
                            </div>
                            

                    
                    
                    
                    <div className="cards">
                                <div className="top">
                                   <img src={mahaganapati} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Maha Ganapati Temple</h1>
                                    <p>Dedicated to Lord Ganesha, this temple
                                 is located near the Mahabaleshwara temple and 
                                quite popular among pilgrims visiting Gokarna.</p>
                                  <button className='btn'>4.5km</button>

                                </div>
                            </div>
        
                   
                    <div className="cards">
                                <div className="top">
                                   <img src={beachtrekking} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Beach Trekking</h1>
                                         <p>Want to trek? You can go to the beach trekking 
                                with an experienced guide, rejoice in nature and
                                 enjoy every moment with a fascinating journey.</p>
                                  <button className='btn'>1.5km</button>

                                </div>
                            </div>
               
                    <div className="cards">
                                <div className="top">
                                   <img src={cityshopping} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>City Shopping</h1>
                                     <p>There are small shops in the town selling some
                                 religious trinkets, incense sticks and some cheap clothes.
                                  There are no souvenirs in particular that 
                                tourists generally carry from Gokarna.</p>    
                                  <button className='btn'>4 km</button>

                                </div>
                            </div>
                   
                    <div className="cards">
                                <div className="top">
                                   <img src={halfmoon} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Half Moon Beach</h1>
                                     <p>Half Moon is a smaller, less popular and 
                                hence a less crowded beach,
                                 yet quite beautiful beach.</p>
                                  <button className='btn'>8 km</button>

                                </div>
                            </div>
                    
              
                     
                    <div className="cards">
                                <div className="top">
                                   <img src={belekanbeach} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Belekan Beach</h1>
                                     <p>Belekan Beach in Gokarna is a remote location 
                                accessible mainly via a boat ride from Gokarna Beach that is known for its calm blue
                                 water and magnificent views of the hills around.</p>
                                  <button className='btn'>11 km</button>

                                </div>
                            </div>
                 
                    <div className="cards">
                                <div className="top">
                                   <img src={Gokarnaabeach} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Gokarna Beach</h1>
                                    <p>Located close to Mahabaleshwara Temple, Gokarna beach is most
                                 popular with pilgrims coming to visit the temples.</p>
                                  <button className='btn'>8 km</button>

                                </div>
                            </div>
                   
                    <div className="cards">
                                <div className="top">
                                   <img src={kotiteertha} alt="bb"/>
                                    
                                </div>
                                <div className="bottom">
                                    <h1>Koti Teertha</h1>
                                     <p>A man made tank, Koti Tirtha is 
                                considered to be
                                 extremely sacred and is used for ritual bathing and immersing idols.
                                 The tank is surrounded by temples on all sides.</p>
                                   
                                  <button className='btn'>5 km</button>

                                </div>
                            </div>
                    


        
            </div>
        </main>
        
        </>
    )
}
export default Nearby;