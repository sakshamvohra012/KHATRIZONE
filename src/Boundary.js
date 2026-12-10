import React from 'react';
import {View,Text,Pressable} from 'react-native';
export default class Boundary extends React.Component{
  state={e:null};static getDerivedStateFromError(e){return {e}}
  render(){if(!this.state.e)return this.props.children;
    return <View style={{flex:1,backgroundColor:'#000',alignItems:'center',justifyContent:'center',padding:30}}>
      <Text style={{color:'#fff',fontSize:18,fontWeight:'800',letterSpacing:1.5,textAlign:'center'}}>SOMETHING WENT WRONG</Text>
      <Text style={{color:'#888',fontSize:12,textAlign:'center',marginTop:10}}>Your data is safe. Tap to reload the screen.</Text>
      <Pressable onPress={()=>this.setState({e:null})} style={{marginTop:22,paddingVertical:14,paddingHorizontal:34,borderRadius:16,borderWidth:1,borderColor:'#555'}}><Text style={{color:'#fff',fontWeight:'800',letterSpacing:1.2}}>RELOAD</Text></Pressable></View>}}
