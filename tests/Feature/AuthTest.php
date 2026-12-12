<?php 


use App\Models\User;   
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase{
    use RefreshDatabase;
    public function test_user_can_login_with_correct_password():void{
  $user=User::factory()->create([
        'password'=>bcrypt('password')]);
        $response=$this->post('/login',['email'=>$user->email,'password'=>'password']);
        $response->assertRedirect(route('dashboard')); 
        $this->assertAuthenticated();
    }
public function test_user_can_login_with_wrong_password():void{
    //Arrange
    $user=[
        'email'=>'hicham@gmail.com', 
        'password'=>'12345678'
    ];
    //act
    $response=$this->post('/login',$user); 
    $response->assertRedirectBack(); 
    $this->assertGuest();
}
}




?>